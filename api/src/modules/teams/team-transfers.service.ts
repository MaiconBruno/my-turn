import { Injectable } from '@nestjs/common';
import { currentActor, isManagerOf, type Actor } from '../../common/access/access';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService, type TransactionClient } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { named, notify } from '../notifications/notify';
import { lockMembership } from '../reservations/locking/locks';
import { pageArgs, toPaged } from '../../common/pagination/pagination';

const name = { select: { name: true } };

/** Pedido e cancelamento de transferência; a decisão fica em `pending`. */
@Injectable()
export class TeamTransfersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  /** UC32: os pedidos pendentes que a própria pessoa enviou. */
  async sent(actorId: string, page?: number) {
    const where = { status: 'pending' as const, requestedById: actorId };
    const total = await this.prisma.teamTransfer.count({ where });
    const found = await this.prisma.teamTransfer.findMany({
      where,
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      include: { user: name, fromTeam: name, toTeam: name },
      ...pageArgs(page),
    });
    const items = found.map((one) => ({
      id: one.id,
      userName: one.user.name,
      fromTeamName: one.fromTeam.name,
      toTeamName: one.toTeam.name,
    }));
    return toPaged(items, total, page);
  }

  /**
   * RF11: quem pode ser transferido, só com nome e equipe atual. O gerente de destino precisa
   * escolher alguém de outra equipe, sem ver e-mail nem outros dados (RF51).
   */
  candidates() {
    return this.prisma.user.findMany({
      where: { role: 'collaborator', anonymizedAt: null, teamId: { not: null } },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      select: { id: true, name: true, team: { select: { id: true, name: true } } },
    });
  }

  /** UC07, RF11, RF12, RF68: o pedido conta como o aceite da equipe de quem pede. */
  async request(actorId: string, userId: string, toTeamId: string): Promise<{ id: string }> {
    return this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      await currentActor(tx, actorId);
      const user = await tx.user.findUnique({ where: { id: userId } });
      if (!user) throw new BusinessRuleError('USER_NOT_FOUND');
      if (user.anonymizedAt) throw new BusinessRuleError('USER_ALREADY_ANONYMIZED');
      // Quem não tem equipe entra direto (UC28); transferir é só entre duas equipes.
      const fromTeamId = user.teamId;
      if (!fromTeamId) throw new BusinessRuleError('VALIDATION_ERROR', { fields: ['userId'] });
      if (!(await tx.team.findUnique({ where: { id: toTeamId } }))) {
        throw new BusinessRuleError('TEAM_NOT_FOUND');
      }
      if (fromTeamId === toTeamId) {
        throw new BusinessRuleError('VALIDATION_ERROR', { fields: ['toTeamId'] });
      }
      const fromOrigin = await isManagerOf(tx, actorId, fromTeamId);
      if (!fromOrigin && !(await isManagerOf(tx, actorId, toTeamId))) {
        throw new BusinessRuleError('FORBIDDEN_SCOPE');
      }
      if (await tx.teamTransfer.findFirst({ where: { userId, status: 'pending' } })) {
        throw new BusinessRuleError('TRANSFER_ALREADY_PENDING');
      }
      const transfer = await tx.teamTransfer.create({
        data: {
          userId,
          fromTeamId,
          toTeamId,
          requestedById: actorId,
          ...(fromOrigin ? { fromManagerId: actorId } : { toManagerId: actorId }),
        },
      });
      const others = await tx.teamManager.findMany({
        where: { teamId: fromOrigin ? toTeamId : fromTeamId, userId: { not: actorId } },
      });
      await notify(
        tx,
        others.map((link) => link.userId),
        'transfer_requested',
        `Há uma transferência de ${user.name} aguardando a sua decisão.`,
        { transferId: transfer.id, ...named(user) },
      );
      await this.record(tx, actorId, 'transfer_requested', transfer.id, {
        userId,
        fromTeamId,
        toTeamId,
      });
      return { id: transfer.id };
    });
  }

  /** UC32, RF67: cancela quem pediu, ou o admin. */
  async cancel(actor: Actor, id: string): Promise<void> {
    await this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      const transfer = await tx.teamTransfer.findUnique({ where: { id } });
      if (!transfer) throw new BusinessRuleError('TRANSFER_NOT_FOUND');
      if (actor.role !== 'admin' && transfer.requestedById !== actor.id) {
        throw new BusinessRuleError('FORBIDDEN_SCOPE');
      }
      const { count } = await tx.teamTransfer.updateMany({
        where: { id, status: 'pending' },
        data: { status: 'canceled', decidedAt: new Date() },
      });
      if (count === 0) throw new BusinessRuleError('TRANSFER_ALREADY_DECIDED');
      await this.record(tx, actor.id, 'transfer_canceled', id);
    });
  }

  private record(
    tx: TransactionClient,
    actorId: string,
    action: string,
    entityId: string,
    details?: Record<string, unknown>,
  ): Promise<void> {
    const entity = 'team_transfer';
    return this.audit.record(
      { type: 'action', area: 'teams', actorId, action, entity, entityId, details },
      tx,
    );
  }
}
