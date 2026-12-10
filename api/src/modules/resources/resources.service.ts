import { Injectable } from '@nestjs/common';
import type { Resource, ResourceCategory } from '@prisma/client';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService, type TransactionClient } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { notify } from '../notifications/notify';
import {
  cancelReservations,
  findFuture,
  findOngoing,
  peopleOf,
  toImpact,
  type ImpactItem,
} from '../reservation-impact/reservation-impact';
import { lockPeople, lockResources } from '../reservations/locking/locks';
import { categoryColumns } from './category-fields';
import type { CreateResourceDto, ResourceFieldsDto, UpdateResourceDto } from './dto/resources.dto';
import { invalidatedBy } from './invalidated';
import type { Actor } from '../../common/access/access';
import { pageArgs, toPaged } from '../../common/pagination/pagination';

export const DEACTIVATED_REASON = 'Recurso inativado';

function visibleTo(actor: Actor): { isActive?: boolean } {
  return actor.role === 'admin' ? {} : { isActive: true };
}

@Injectable()
export class ResourcesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  /** Recurso inativo só aparece para o admin (RF19). */
  async list(actor: Actor, category?: ResourceCategory, page?: number) {
    const where = { category, ...visibleTo(actor) };
    const total = await this.prisma.resource.count({ where });
    const items = await this.prisma.resource.findMany({
      where,
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      ...pageArgs(page),
    });
    return toPaged(items, total, page);
  }

  options(actor: Actor): Promise<Resource[]> {
    return this.prisma.resource.findMany({
      where: visibleTo(actor),
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    });
  }

  async detail(actor: Actor, id: string): Promise<Resource> {
    const resource = await this.prisma.resource.findFirst({
      where: { id, ...visibleTo(actor) },
    });
    if (!resource) throw new BusinessRuleError('RESOURCE_NOT_FOUND');
    return resource;
  }

  /** UC10, RF15–RF17. */
  async create(actorId: string, input: CreateResourceDto): Promise<Resource> {
    const data = { category: input.category, ...categoryColumns(input.category, input) };
    return this.prisma.transaction(async (tx) => {
      const resource = await tx.resource.create({ data });
      await this.record(tx, actorId, 'resource_created', resource.id, { after: data });
      return resource;
    });
  }

  async updatePreview(id: string, input: ResourceFieldsDto): Promise<ImpactItem[]> {
    const resource = await this.find(this.prisma, id);
    const after = { ...resource, ...categoryColumns(resource.category, input, resource) };
    const future = await findFuture(this.prisma, { resourceId: id });
    return toImpact(invalidatedBy(resource, after, future, await findOngoing(this.prisma, id)));
  }

  async update(actorId: string, id: string, input: UpdateResourceDto): Promise<ImpactItem[]> {
    return this.prisma.transaction(async (tx) => {
      await lockResources(tx, [id]);
      const resource = await this.find(tx, id);
      const data = categoryColumns(resource.category, input, resource);
      const future = await findFuture(tx, { resourceId: id });
      const ongoing = await findOngoing(tx, id);
      const affected = invalidatedBy(resource, { ...resource, ...data }, future, ongoing);
      if (affected.length > 0 && !input.confirmImpact) {
        throw new BusinessRuleError('IMPACT_CONFIRMATION_REQUIRED');
      }
      await lockPeople(tx, peopleOf(affected));
      await tx.resource.update({ where: { id }, data });
      await tx.reservationAgendaView.updateMany({
        where: { resourceId: id, startAt: { gt: new Date() } },
        data: { resourceName: data.name },
      });
      await cancelReservations(tx, this.audit, affected, {
        actorId,
        reason: 'Recurso alterado',
        notification: 'reservation_canceled',
      });
      await this.record(tx, actorId, 'resource_updated', id, { before: resource, after: data });
      return toImpact(affected);
    });
  }

  async deactivatePreview(id: string): Promise<ImpactItem[]> {
    await this.find(this.prisma, id);
    return toImpact(await findFuture(this.prisma, { resourceId: id }));
  }

  /** UC11, RF18: reconfere a lista com o recurso travado (RNF28). */
  async deactivate(actorId: string, id: string): Promise<ImpactItem[]> {
    return this.prisma.transaction(async (tx) => {
      await lockResources(tx, [id]);
      const resource = await this.find(tx, id);
      if (!resource.isActive) throw new BusinessRuleError('RESOURCE_ALREADY_INACTIVE');
      const affected = await findFuture(tx, { resourceId: id });
      await lockPeople(tx, peopleOf(affected));
      await tx.resource.update({ where: { id }, data: { isActive: false } });
      await cancelReservations(tx, this.audit, affected, {
        actorId,
        reason: DEACTIVATED_REASON,
        notification: 'resource_deactivated',
      });
      await this.record(tx, actorId, 'resource_deactivated', id, { name: resource.name });
      return toImpact(affected);
    });
  }

  /** UC30, RF70: não recria reservas, só avisa quem teria reserva ainda futura. */
  async reactivate(actorId: string, id: string): Promise<void> {
    await this.prisma.transaction(async (tx) => {
      await lockResources(tx, [id]);
      const resource = await this.find(tx, id);
      if (resource.isActive) throw new BusinessRuleError('RESOURCE_ALREADY_ACTIVE');
      await tx.resource.update({ where: { id }, data: { isActive: true } });
      const canceled = await tx.reservation.findMany({
        where: {
          resourceId: id,
          startAt: { gt: new Date() },
          statusControl: { status: 'canceled', statusReason: DEACTIVATED_REASON },
        },
        select: { ownerId: true },
      });
      await notify(
        tx,
        canceled.map((one) => one.ownerId),
        'resource_reactivated',
        `${resource.name} voltou a aceitar reservas.`,
        { resourceId: id },
      );
      await this.record(tx, actorId, 'resource_reactivated', id, { name: resource.name });
    });
  }

  private async find(db: TransactionClient, id: string): Promise<Resource> {
    const resource = await db.resource.findUnique({ where: { id } });
    if (!resource) throw new BusinessRuleError('RESOURCE_NOT_FOUND');
    return resource;
  }

  private record(
    tx: TransactionClient,
    actorId: string,
    action: string,
    entityId: string,
    details: Record<string, unknown>,
  ): Promise<void> {
    return this.audit.record(
      { type: 'action', area: 'resources', actorId, action, entity: 'resource', entityId, details },
      tx,
    );
  }
}
