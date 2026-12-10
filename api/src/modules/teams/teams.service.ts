import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { assertTeamScope, currentActor, type Actor } from '../../common/access/access';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService, type TransactionClient } from '../../common/prisma/prisma.service';
import { emailFor } from '../../common/privacy/mask-email';
import { AuditService } from '../audit/audit.service';
import { lockMembership } from '../reservations/locking/locks';
import {
  assertTeamLimit,
  cancelJoinRequestsTo,
  cancelRequestsOf,
  moveCollaborator,
} from './membership';
import { pageArgs, toPaged } from '../../common/pagination/pagination';

const summaryOf = {
  managers: { select: { userId: true } },
  _count: { select: { members: true } },
} satisfies Prisma.TeamInclude;

const summary = (team: Prisma.TeamGetPayload<{ include: typeof summaryOf }>) => ({
  id: team.id,
  name: team.name,
  managerIds: team.managers.map((link) => link.userId),
  memberCount: team._count.members,
});

@Injectable()
export class TeamsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  /** O gerente vê só as equipes dele. Gerentes e membros vêm por rota própria, paginados. */
  async list(actor: Actor, page?: number) {
    const where = this.scope(actor);
    const total = await this.prisma.team.count({ where });
    const teams = await this.prisma.team.findMany({
      where,
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      include: summaryOf,
      ...pageArgs(page),
    });
    return toPaged(teams.map(summary), total, page);
  }

  /** Todas as equipes do escopo, só id e nome, para filtros e seletores (RNF35). */
  options(actor: Actor) {
    return this.prisma.team.findMany({
      where: this.scope(actor),
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      select: { id: true, name: true },
    });
  }

  async detail(actor: Actor, teamId: string) {
    const team = await this.prisma.team.findUnique({ where: { id: teamId }, include: summaryOf });
    if (!team) throw new BusinessRuleError('TEAM_NOT_FOUND');
    await assertTeamScope(this.prisma, actor, teamId);
    return summary(team);
  }

  managers(actor: Actor, teamId: string, page?: number) {
    return this.people(actor, teamId, { managedTeams: { some: { teamId } } }, page);
  }

  members(actor: Actor, teamId: string, page?: number) {
    return this.people(actor, teamId, { teamId }, page);
  }

  /** O e-mail dos outros sai mascarado para o gerente (RF82). */
  private async people(actor: Actor, teamId: string, where: Prisma.UserWhereInput, page?: number) {
    await this.find(this.prisma, teamId);
    await assertTeamScope(this.prisma, actor, teamId);
    const total = await this.prisma.user.count({ where });
    const found = await this.prisma.user.findMany({
      where,
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      select: { id: true, name: true, email: true },
      ...pageArgs(page),
    });
    const items = found.map((one) => ({
      id: one.id,
      name: one.name,
      email: emailFor(actor, one),
    }));
    return toPaged(items, total, page);
  }

  private scope(actor: Actor): Prisma.TeamWhereInput {
    return actor.role === 'admin' ? {} : { managers: { some: { userId: actor.id } } };
  }

  /** Só id e nome, para o gerente escolher o destino de uma transferência (RF11). */
  directory() {
    return this.prisma.team.findMany({
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      select: { id: true, name: true },
    });
  }

  /**
   * UC25: o admin cria indicando quem gerencia (RF53); o gerente vira gerente da equipe que cria
   * (RF54), até o limite de 3 (RF55). Equipe sempre com gerente (RF79).
   */
  async create(actorId: string, name: string, chosen?: string[]): Promise<{ id: string }> {
    return this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      const actor = await currentActor(tx, actorId);
      let managerIds = chosen ?? [];
      if (actor.role === 'manager') {
        // Escolher quem gerencia é só do administrador.
        if (chosen) throw new BusinessRuleError('FORBIDDEN_ROLE');
        await assertTeamLimit(tx, actorId);
        managerIds = [actorId];
      }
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
      await lockMembership(tx);
      const actor = await currentActor(tx, actorId);
      const team = await this.find(tx, teamId);
      await assertTeamScope(tx, actor, teamId);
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
      await cancelJoinRequestsTo(tx, this.audit, { userIds: managerIds, teamId, actorId });
      await this.record(tx, actorId, 'team_managers_changed', teamId, {
        before,
        after: managerIds,
      });
    });
  }

  /**
   * UC28: o admin adiciona ou move direto, sem aceite (RF10); o gerente só traz quem está sem
   * equipe (RF52).
   */
  async addMember(actorId: string, teamId: string, userId: string): Promise<void> {
    await this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      const actor = await currentActor(tx, actorId);
      await this.find(tx, teamId);
      await assertTeamScope(tx, actor, teamId);
      const user = await tx.user.findUnique({ where: { id: userId } });
      if (!user) throw new BusinessRuleError('USER_NOT_FOUND');
      if (user.anonymizedAt) throw new BusinessRuleError('USER_ALREADY_ANONYMIZED');
      // Só colaborador é membro; gerente se vincula pela lista de gerentes (modelagem 2.1).
      if (user.role !== 'collaborator') {
        throw new BusinessRuleError('VALIDATION_ERROR', { fields: ['userId'] });
      }
      if (user.teamId === teamId) return;
      if (actor.role === 'manager' && user.teamId) {
        throw new BusinessRuleError('USER_ALREADY_IN_TEAM');
      }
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
