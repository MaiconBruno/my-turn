import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { assertTeamScope, isManagerOf, type Actor } from '../../common/access/access';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { notify } from '../notifications/notify';
import { lockMembership } from '../reservations/locking/locks';
import { assertTeamLimit, cancelRequestsOf, moveCollaborator } from '../teams/membership';
import { decideReservation } from '../reservations/commands/decide-reservation';
import type { ListPendingDto } from './dto/pending.dto';

const name = { select: { name: true } };

const managedBy = (userId: string) => ({ managers: { some: { userId } } });

interface Decision {
  actor: Actor;
  id: string;
  accept: boolean;
  reason?: string;
}

const outcome = (what: string, { accept, reason }: Decision) =>
  accept ? `${what} aceita.` : `${what} recusada.${reason ? ` Motivo: ${reason}` : ''}`;

@Injectable()
export class PendingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  /**
   * UC29, RF60, RF61, RF84: o admin vê as de todas as equipes; o gerente, as que ele pode decidir.
   * `teamId` é o filtro por equipe (RF58).
   */
  async list(actor: Actor, { type, teamId }: ListPendingDto = {}) {
    if (teamId) await assertTeamScope(this.prisma, actor, teamId);
    const wants = (kind: ListPendingDto['type']) => !type || type === kind;
    return {
      reservations: wants('reservations') ? await this.reservations(actor, teamId) : [],
      transfers: wants('transfers') ? await this.transfers(actor, teamId) : [],
      managerRequests: wants('managerRequests') ? await this.managerRequests(actor, teamId) : [],
    };
  }

  approveReservation(actor: Actor, reservationId: string): Promise<void> {
    return decideReservation(this.prisma, this.audit, { actor, reservationId, approve: true });
  }

  refuseReservation(actor: Actor, reservationId: string, reason?: string): Promise<void> {
    const decision = { actor, reservationId, approve: false, reason };
    return decideReservation(this.prisma, this.audit, decision);
  }

  /** UC08, RF12. */
  async decideTransfer(decision: Decision): Promise<void> {
    const { actor, id, accept, reason } = decision;
    const actorId = actor.id;
    await this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      const transfer = await tx.teamTransfer.findUnique({ where: { id }, include: { user: true } });
      if (!transfer) throw new BusinessRuleError('TRANSFER_NOT_FOUND');
      // RF12: o pedido já é o aceite de um lado; o gerente decide pelo lado que falta.
      const missing = transfer.fromManagerId
        ? { teamId: transfer.toTeamId, column: 'toManagerId' }
        : { teamId: transfer.fromTeamId, column: 'fromManagerId' };
      const byManager = actor.role !== 'admin';
      if (byManager && !(await isManagerOf(tx, actorId, missing.teamId))) {
        throw new BusinessRuleError('FORBIDDEN_SCOPE');
      }
      // Transição condicionada ao estado atual: a segunda decisão recebe 409 (arquitetura 5.3).
      const { count } = await tx.teamTransfer.updateMany({
        where: { id, status: 'pending' },
        data: {
          status: accept ? 'accepted' : 'refused',
          reason,
          decidedAt: new Date(),
          ...(byManager ? { [missing.column]: actorId } : {}),
        },
      });
      if (count === 0) throw new BusinessRuleError('TRANSFER_ALREADY_DECIDED');
      if (accept) {
        await moveCollaborator(tx, this.audit, {
          user: transfer.user,
          toTeamId: transfer.toTeamId,
          actorId,
          action: 'member_moved',
        });
      }
      await notify(
        tx,
        [transfer.requestedById],
        'transfer_decided',
        outcome('Transferência', decision),
        { transferId: id },
      );
      await this.audit.record(
        {
          type: 'action',
          area: 'teams',
          actorId,
          action: accept ? 'transfer_accepted' : 'transfer_refused',
          entity: 'team_transfer',
          entityId: id,
          details: { reason },
        },
        tx,
      );
    });
  }

  /** UC26, RF56, RF57, RNF24: o limite de equipes é reconferido no aceite. */
  async decideManagerRequest(decision: Decision): Promise<void> {
    const { actor, id, accept, reason } = decision;
    const actorId = actor.id;
    await this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      const request = await tx.teamManagerRequest.findUnique({
        where: { id },
        include: { toManager: true },
      });
      if (!request) throw new BusinessRuleError('MANAGER_REQUEST_NOT_FOUND');
      // RF57: além do admin, só quem recebeu o pedido decide.
      if (actor.role !== 'admin' && request.toManagerId !== actorId) {
        throw new BusinessRuleError('FORBIDDEN_SCOPE');
      }
      const { count } = await tx.teamManagerRequest.updateMany({
        where: { id, status: 'pending' },
        data: { status: accept ? 'accepted' : 'refused', reason, decidedAt: new Date() },
      });
      if (count === 0) throw new BusinessRuleError('MANAGER_REQUEST_ALREADY_DECIDED');
      if (accept) {
        const { teamId, toManagerId, fromManagerId } = request;
        if (request.toManager.role !== 'manager') throw new BusinessRuleError('NOT_A_MANAGER');
        await assertTeamLimit(tx, toManagerId, teamId);
        await tx.teamManager.createMany({
          data: [{ teamId, userId: toManagerId }],
          skipDuplicates: true,
        });
        if (request.type === 'handover') {
          await tx.teamManager.deleteMany({ where: { teamId, userId: fromManagerId } });
          // Quem passou a equipe não deixa outros pedidos dela em aberto.
          await cancelRequestsOf(tx, this.audit, { userIds: [fromManagerId], teamId, actorId });
        }
      }
      await notify(
        tx,
        [request.fromManagerId],
        'manager_request_decided',
        outcome('Solicitação de gerência', decision),
        { requestId: id },
      );
      await this.audit.record(
        {
          type: 'action',
          area: 'teams',
          actorId,
          action: accept ? 'manager_request_accepted' : 'manager_request_refused',
          entity: 'team_manager_request',
          entityId: id,
          details: { reason },
        },
        tx,
      );
    });
  }

  private async reservations(actor: Actor, teamId?: string) {
    // Reserva de quem não tem equipe é do admin (RF84).
    const owner: Prisma.UserWhereInput = {
      ...(teamId ? { teamId } : {}),
      ...(actor.role === 'admin' ? {} : { team: managedBy(actor.id) }),
    };
    const found = await this.prisma.reservation.findMany({
      where: { startAt: { gt: new Date() }, statusControl: { status: 'pending' }, owner },
      orderBy: [{ startAt: 'asc' }, { id: 'asc' }],
      include: { resource: name, owner: { select: { name: true, team: name } } },
    });
    return found.map((one) => ({
      id: one.id,
      resourceName: one.resource.name,
      ownerName: one.owner.name,
      teamName: one.owner.team?.name ?? null,
      startAt: one.startAt,
      endAt: one.endAt,
    }));
  }

  private async transfers(actor: Actor, teamId?: string) {
    const mine: Prisma.TeamTransferWhereInput = {
      OR: [
        { fromManagerId: { not: null }, toTeam: managedBy(actor.id) },
        { toManagerId: { not: null }, fromTeam: managedBy(actor.id) },
      ],
    };
    const found = await this.prisma.teamTransfer.findMany({
      where: {
        status: 'pending',
        AND: [
          actor.role === 'admin' ? {} : mine,
          teamId ? { OR: [{ fromTeamId: teamId }, { toTeamId: teamId }] } : {},
        ],
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      include: { user: name, fromTeam: name, toTeam: name, requestedBy: name },
    });
    return found.map((one) => ({
      id: one.id,
      userName: one.user.name,
      fromTeamName: one.fromTeam.name,
      toTeamName: one.toTeam.name,
      requestedByName: one.requestedBy.name,
    }));
  }

  private async managerRequests(actor: Actor, teamId?: string) {
    const found = await this.prisma.teamManagerRequest.findMany({
      where: {
        status: 'pending',
        teamId,
        ...(actor.role === 'admin' ? {} : { toManagerId: actor.id }),
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      include: { team: name, fromManager: name, toManager: name },
    });
    return found.map((one) => ({
      id: one.id,
      type: one.type,
      teamName: one.team.name,
      fromManagerName: one.fromManager.name,
      toManagerName: one.toManager.name,
    }));
  }
}
