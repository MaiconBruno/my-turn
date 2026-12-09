import { Injectable } from '@nestjs/common';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService, type TransactionClient } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { lockMembership } from '../reservations/locking/locks';
import { cancelRequestsOf, moveCollaborator } from './membership';

const person = { select: { id: true, name: true, email: true } };

@Injectable()
export class TeamsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list() {
    const teams = await this.prisma.team.findMany({
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      include: {
        managers: { include: { user: person } },
        members: { ...person, orderBy: { name: 'asc' } },
      },
    });
    return teams.map(({ id, name, managers, members }) => ({
      id,
      name,
      managers: managers.map((link) => link.user),
      members,
    }));
  }

  /** UC25, RF53: o admin cria já indicando quem gerencia (equipe sempre com gerente, RF79). */
  async create(actorId: string, name: string, managerIds: string[]): Promise<{ id: string }> {
    return this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      await this.assertManagers(tx, managerIds);
      const team = await tx.team.create({
        data: {
          name,
          createdById: actorId,
          managers: { create: managerIds.map((userId) => ({ userId })) },
        },
      });
      await this.record(tx, actorId, 'team_created', team.id, { name, managerIds });
      return { id: team.id };
    });
  }

  async rename(actorId: string, teamId: string, name: string): Promise<void> {
    await this.prisma.transaction(async (tx) => {
      const team = await this.find(tx, teamId);
      await tx.team.update({ where: { id: teamId }, data: { name } });
      await this.record(tx, actorId, 'team_renamed', teamId, { before: team.name, after: name });
    });
  }

  /** RF53: o admin define os gerentes, sem o limite de 3 equipes. */
  async setManagers(actorId: string, teamId: string, managerIds: string[]): Promise<void> {
    await this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      await this.find(tx, teamId);
      if (managerIds.length === 0) throw new BusinessRuleError('LAST_TEAM_MANAGER');
      await this.assertManagers(tx, managerIds);
      const before = (await tx.teamManager.findMany({ where: { teamId } })).map((l) => l.userId);
      await tx.teamManager.deleteMany({ where: { teamId, userId: { notIn: managerIds } } });
      await tx.teamManager.createMany({
        data: managerIds.map((userId) => ({ teamId, userId })),
        skipDuplicates: true,
      });
      const removed = before.filter((id) => !managerIds.includes(id));
      await cancelRequestsOf(tx, this.audit, { userIds: removed, teamId, actorId });
      // Quem o admin acabou de vincular não precisa mais responder ao pedido de entrada.
      await tx.teamManagerRequest.updateMany({
        where: { teamId, status: 'pending', toManagerId: { in: managerIds } },
        data: { status: 'canceled', decidedAt: new Date() },
      });
      await this.record(tx, actorId, 'team_managers_changed', teamId, {
        before,
        after: managerIds,
      });
    });
  }

  /** UC28 e RF10: o admin adiciona ou move direto, sem aceite. */
  async addMember(actorId: string, teamId: string, userId: string): Promise<void> {
    await this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      await this.find(tx, teamId);
      const user = await tx.user.findUnique({ where: { id: userId } });
      if (!user) throw new BusinessRuleError('USER_NOT_FOUND');
      if (user.anonymizedAt) throw new BusinessRuleError('USER_ALREADY_ANONYMIZED');
      // Só colaborador é membro; gerente se vincula pela lista de gerentes (modelagem 2.1).
      if (user.role !== 'collaborator') {
        throw new BusinessRuleError('VALIDATION_ERROR', { fields: ['userId'] });
      }
      if (user.teamId === teamId) return;
      const action = user.teamId ? 'member_moved' : 'member_added';
      await moveCollaborator(tx, this.audit, { user, toTeamId: teamId, actorId, action });
    });
  }

  /** UC06, RF09. */
  async removeMember(actorId: string, teamId: string, userId: string): Promise<void> {
    await this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      await this.find(tx, teamId);
      const user = await tx.user.findFirst({ where: { id: userId, teamId } });
      if (!user) throw new BusinessRuleError('USER_NOT_FOUND');
      await moveCollaborator(tx, this.audit, {
        user,
        toTeamId: null,
        actorId,
        action: 'member_removed',
      });
    });
  }

  private async find(tx: TransactionClient, id: string) {
    const team = await tx.team.findUnique({ where: { id } });
    if (!team) throw new BusinessRuleError('TEAM_NOT_FOUND');
    return team;
  }

  private async assertManagers(tx: TransactionClient, ids: string[]): Promise<void> {
    if (ids.length === 0) throw new BusinessRuleError('LAST_TEAM_MANAGER');
    const found = await tx.user.count({
      where: { id: { in: ids }, role: 'manager', anonymizedAt: null },
    });
    if (found !== ids.length) throw new BusinessRuleError('NOT_A_MANAGER');
  }

  private record(
    tx: TransactionClient,
    actorId: string,
    action: string,
    entityId: string,
    details: Record<string, unknown>,
  ): Promise<void> {
    return this.audit.record(
      { type: 'action', area: 'teams', actorId, action, entity: 'team', entityId, details },
      tx,
    );
  }
}
