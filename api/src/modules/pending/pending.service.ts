import { Injectable } from '@nestjs/common';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { notify } from '../notifications/notify';
import { lockMembership } from '../reservations/locking/locks';
import { MANAGER_TEAM_LIMIT, moveCollaborator } from '../teams/membership';
import { decideReservation } from '../reservations/commands/decide-reservation';
import type { ListPendingDto } from './dto/pending.dto';

const name = { select: { name: true } };

interface Decision {
  actorId: string;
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

  /** UC29, RF60, RF61, RF84: o admin vê as de todas as equipes. */
  async list(type?: ListPendingDto['type']) {
    const wants = (kind: ListPendingDto['type']) => !type || type === kind;
    return {
      reservations: wants('reservations') ? await this.reservations() : [],
      transfers: wants('transfers') ? await this.transfers() : [],
      managerRequests: wants('managerRequests') ? await this.managerRequests() : [],
    };
  }

  approveReservation(actorId: string, reservationId: string): Promise<void> {
    return decideReservation(this.prisma, this.audit, { actorId, reservationId, approve: true });
  }

  refuseReservation(actorId: string, reservationId: string, reason?: string): Promise<void> {
    const decision = { actorId, reservationId, approve: false, reason };
    return decideReservation(this.prisma, this.audit, decision);
  }

  /** UC08, RF12. */
  async decideTransfer(decision: Decision): Promise<void> {
    const { actorId, id, accept, reason } = decision;
    await this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      const transfer = await tx.teamTransfer.findUnique({ where: { id }, include: { user: true } });
      if (!transfer) throw new BusinessRuleError('TRANSFER_NOT_FOUND');
      // Transição condicionada ao estado atual: a segunda decisão recebe 409 (arquitetura 5.3).
      const { count } = await tx.teamTransfer.updateMany({
        where: { id, status: 'pending' },
        data: { status: accept ? 'accepted' : 'refused', reason, decidedAt: new Date() },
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
    const { actorId, id, accept, reason } = decision;
    await this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      const request = await tx.teamManagerRequest.findUnique({
        where: { id },
        include: { toManager: true },
      });
      if (!request) throw new BusinessRuleError('MANAGER_REQUEST_NOT_FOUND');
      const { count } = await tx.teamManagerRequest.updateMany({
        where: { id, status: 'pending' },
        data: { status: accept ? 'accepted' : 'refused', reason, decidedAt: new Date() },
      });
      if (count === 0) throw new BusinessRuleError('MANAGER_REQUEST_ALREADY_DECIDED');
      if (accept) {
        const { teamId, toManagerId, fromManagerId } = request;
        if (request.toManager.role !== 'manager') throw new BusinessRuleError('NOT_A_MANAGER');
        const managed = await tx.teamManager.count({
          where: { userId: toManagerId, teamId: { not: teamId } },
        });
        if (managed >= MANAGER_TEAM_LIMIT) throw new BusinessRuleError('MANAGER_TEAM_LIMIT');
        await tx.teamManager.createMany({
          data: [{ teamId, userId: toManagerId }],
          skipDuplicates: true,
        });
        if (request.type === 'handover') {
          await tx.teamManager.deleteMany({ where: { teamId, userId: fromManagerId } });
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

  private async reservations() {
    const found = await this.prisma.reservation.findMany({
      where: { startAt: { gt: new Date() }, statusControl: { status: 'pending' } },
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

  private async transfers() {
    const found = await this.prisma.teamTransfer.findMany({
      where: { status: 'pending' },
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

  private async managerRequests() {
    const found = await this.prisma.teamManagerRequest.findMany({
      where: { status: 'pending' },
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
