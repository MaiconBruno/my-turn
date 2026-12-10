import { Injectable } from '@nestjs/common';
import type { TeamManagerRequestType } from '@prisma/client';
import { currentActor, isManagerOf } from '../../common/access/access';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { notify } from '../notifications/notify';
import { lockMembership } from '../reservations/locking/locks';
import { assertTeamLimit } from './membership';
import { pageArgs, toPaged } from '../../common/pagination/pagination';

const name = { select: { name: true } };

interface Request {
  teamId: string;
  toManagerId: string;
  type: TeamManagerRequestType;
}

/** Pedido de passagem ou integração (UC26); a decisão fica em `pending`. */
@Injectable()
export class ManagerRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async sent(actorId: string, page?: number) {
    const where = { status: 'pending' as const, fromManagerId: actorId };
    const total = await this.prisma.teamManagerRequest.count({ where });
    const found = await this.prisma.teamManagerRequest.findMany({
      where,
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      include: { team: name, toManager: name },
      ...pageArgs(page),
    });
    const items = found.map((one) => ({
      id: one.id,
      type: one.type,
      teamName: one.team.name,
      toManagerName: one.toManager.name,
    }));
    return toPaged(items, total, page);
  }

  /** Os outros gerentes, só com o nome, para escolher quem recebe o pedido. */
  candidates(actorId: string) {
    return this.prisma.user.findMany({
      where: { role: 'manager', anonymizedAt: null, id: { not: actorId } },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      select: { id: true, name: true },
    });
  }

  /** UC26, RF55, RF56: o envio para quem já está no limite é bloqueado. */
  async create(actorId: string, { teamId, toManagerId, type }: Request): Promise<{ id: string }> {
    return this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      await currentActor(tx, actorId);
      const team = await tx.team.findUnique({ where: { id: teamId } });
      if (!team) throw new BusinessRuleError('TEAM_NOT_FOUND');
      if (!(await isManagerOf(tx, actorId, teamId))) {
        throw new BusinessRuleError('FORBIDDEN_SCOPE');
      }
      const target = await tx.user.findUnique({ where: { id: toManagerId } });
      if (target?.role !== 'manager' || target.anonymizedAt || target.id === actorId) {
        throw new BusinessRuleError('NOT_A_MANAGER');
      }
      // Não há o que integrar quando a pessoa já gerencia a equipe.
      if (type === 'join' && (await isManagerOf(tx, toManagerId, teamId))) {
        throw new BusinessRuleError('VALIDATION_ERROR', { fields: ['toManagerId'] });
      }
      await assertTeamLimit(tx, toManagerId, teamId);
      const pending = { teamId, toManagerId, status: 'pending' as const };
      if (await tx.teamManagerRequest.findFirst({ where: pending })) {
        throw new BusinessRuleError('MANAGER_REQUEST_ALREADY_PENDING');
      }
      const request = await tx.teamManagerRequest.create({
        data: { teamId, toManagerId, type, fromManagerId: actorId },
      });
      await notify(
        tx,
        [toManagerId],
        'manager_request',
        type === 'handover'
          ? `Pedido para você assumir a equipe ${team.name}.`
          : `Pedido para você também gerenciar a equipe ${team.name}.`,
        { requestId: request.id },
      );
      await this.audit.record(
        {
          type: 'action',
          area: 'teams',
          actorId,
          action: 'manager_request_sent',
          entity: 'team_manager_request',
          entityId: request.id,
          details: { teamId, toManagerId, type },
        },
        tx,
      );
      return { id: request.id };
    });
  }
}
