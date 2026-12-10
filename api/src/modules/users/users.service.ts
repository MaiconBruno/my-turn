import { randomBytes, randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { Prisma, User, UserRole } from '@prisma/client';
import { assertTeamScope, type Actor } from '../../common/access/access';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService, type TransactionClient } from '../../common/prisma/prisma.service';
import { emailFor } from '../../common/privacy/mask-email';
import { AuditService } from '../audit/audit.service';
import { hashPassword } from '../auth/password';
import {
  cancelReservations,
  findFuture,
  peopleOf,
  removeParticipation,
  toImpact,
  type ImpactItem,
} from '../reservation-impact/reservation-impact';
import { lockMembership, lockPeople, lockResources } from '../reservations/locking/locks';
import { assertNotLastManager, cancelRequestsOf, moveCollaborator } from '../teams/membership';
import { forgetName } from '../notifications/notify';
import type { ListUsersDto } from './dto/users.dto';
import { forgetInReasons } from './forget-reasons';
import { pageArgs, toPaged } from '../../common/pagination/pagination';

export const REMOVED_NAME = 'Usuário removido';

const owned = (userId: string) => ({ ownerId: userId });
const joined = (userId: string): Prisma.ReservationWhereInput => ({
  ownerId: { not: userId },
  participants: { some: { userId, leftAt: null } },
});

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  /**
   * UC27: o admin vê todos, com filtro por equipe (membros e gerentes) e o e-mail completo. O
   * gerente vê os membros das equipes dele e quem está sem equipe (RF51), com o e-mail mascarado.
   */
  async list(actor: Actor, { teamId, page, name }: ListUsersDto = {}) {
    const scope = await this.listFilter(actor, teamId);
    // A busca só estreita o que o perfil já pode ver.
    const where: Prisma.UserWhereInput = name?.trim()
      ? { AND: [scope, { name: { contains: name.trim(), mode: 'insensitive' } }] }
      : scope;
    const total = await this.prisma.user.count({ where });
    const users = await this.prisma.user.findMany({
      where,
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      include: { team: true, managedTeams: { include: { team: true } } },
      ...pageArgs(page),
    });
    const items = users.map((user) => ({
      id: user.id,
      name: user.name,
      email: emailFor(actor, user),
      role: user.role,
      isBlocked: user.isBlocked,
      isAnonymized: user.anonymizedAt !== null,
      team: user.team && { id: user.team.id, name: user.team.name },
      managedTeams: user.managedTeams.map(({ team }) => ({ id: team.id, name: team.name })),
    }));
    return toPaged(items, total, page);
  }

  /** Mesmo escopo da lista, inteiro e sem e-mail: alimenta os seletores (RNF35). */
  async options(actor: Actor, teamId?: string) {
    const users = await this.prisma.user.findMany({
      where: await this.listFilter(actor, teamId),
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      include: { team: true },
    });
    return users.map((user) => ({
      id: user.id,
      name: user.name,
      role: user.role,
      isBlocked: user.isBlocked,
      isAnonymized: user.anonymizedAt !== null,
      team: user.team && { id: user.team.id, name: user.team.name },
    }));
  }

  private async listFilter(actor: Actor, teamId?: string): Promise<Prisma.UserWhereInput> {
    const teamless = { role: 'collaborator' as const, teamId: null, anonymizedAt: null };
    if (teamId === 'none') return teamless;
    if (actor.role === 'admin') {
      return teamId ? { OR: [{ teamId }, { managedTeams: { some: { teamId } } }] } : {};
    }
    if (teamId) {
      await assertTeamScope(this.prisma, actor, teamId);
      return { teamId };
    }
    return { OR: [{ team: { managers: { some: { userId: actor.id } } } }, teamless] };
  }

  /** UC04, RF07. Gerente e admin não são membros de equipe (modelagem 2.1). */
  async changeRole(actorId: string, userId: string, role: UserRole): Promise<void> {
    await this.prisma.transaction(async (tx) => {
      const user = await this.lockTarget(tx, actorId, userId);
      if (user.role === role) return;
      if (user.role === 'manager') {
        await assertNotLastManager(tx, userId);
        await tx.teamManager.deleteMany({ where: { userId } });
        await cancelRequestsOf(tx, this.audit, { userIds: [userId], actorId });
      }
      await tx.user.update({ where: { id: userId }, data: { role } });
      // Só colaborador é membro de equipe: ao mudar de nível, sai com os mesmos avisos (RF13).
      if (role !== 'collaborator' && user.teamId) {
        await moveCollaborator(tx, this.audit, {
          user,
          toTeamId: null,
          actorId,
          action: 'member_removed',
        });
      }
      await this.record(tx, actorId, 'role_changed', userId, { before: user.role, after: role });
    });
  }

  async blockPreview(actorId: string, userId: string): Promise<ImpactItem[]> {
    await this.target(this.prisma, actorId, userId);
    return this.impactOf(userId);
  }

  /** UC05, RF08. */
  async block(actorId: string, userId: string): Promise<ImpactItem[]> {
    return this.prisma.transaction(async (tx) => {
      const user = await this.lockTarget(tx, actorId, userId);
      if (user.isBlocked) throw new BusinessRuleError('USER_ALREADY_BLOCKED');
      const impact = await this.cancelBookingsOf(tx, actorId, userId, 'Usuário bloqueado');
      await tx.user.update({ where: { id: userId }, data: { isBlocked: true } });
      await this.record(tx, actorId, 'user_blocked', userId);
      return impact;
    });
  }

  async unblock(actorId: string, userId: string): Promise<void> {
    await this.prisma.transaction(async (tx) => {
      const user = await this.lockTarget(tx, actorId, userId);
      if (!user.isBlocked) return;
      await tx.user.update({ where: { id: userId }, data: { isBlocked: false } });
      await this.record(tx, actorId, 'user_unblocked', userId);
    });
  }

  async anonymizePreview(actorId: string, userId: string): Promise<ImpactItem[]> {
    return this.blockPreview(actorId, userId);
  }

  /** UC34, RF81: sem volta. Nome e e-mail somem; histórico e auditoria continuam íntegros. */
  async anonymize(actorId: string, userId: string): Promise<ImpactItem[]> {
    const passwordHash = await hashPassword(randomBytes(32).toString('base64url'));
    return this.prisma.transaction(async (tx) => {
      const user = await this.lockTarget(tx, actorId, userId);
      const impact = await this.cancelBookingsOf(tx, actorId, userId, 'Usuário removido');
      await assertNotLastManager(tx, userId);
      await tx.teamManager.deleteMany({ where: { userId } });
      await cancelRequestsOf(tx, this.audit, { userIds: [userId], actorId });
      await tx.teamTransfer.updateMany({
        where: { userId, status: 'pending' },
        data: { status: 'canceled', decidedAt: new Date() },
      });
      await tx.passwordReset.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: new Date() },
      });
      await this.cancelInvitationsSentBy(tx, actorId, userId);
      for (const invitation of await tx.invitation.findMany({ where: { email: user.email } })) {
        await tx.invitation.update({
          where: { id: invitation.id },
          data: {
            email: `removido-${invitation.id}@anonimizado.invalid`,
            canceledAt: invitation.acceptedAt ? null : (invitation.canceledAt ?? new Date()),
          },
        });
      }
      await tx.user.update({
        where: { id: userId },
        data: {
          name: REMOVED_NAME,
          email: `removido-${randomUUID()}@anonimizado.invalid`,
          passwordHash,
          isBlocked: true,
          anonymizedAt: new Date(),
          teamId: null,
          sessionVersion: { increment: 1 },
        },
      });
      await tx.reservationAgendaView.updateMany({
        where: { ownerId: userId },
        data: { ownerName: REMOVED_NAME },
      });
      await forgetName(tx, userId, REMOVED_NAME);
      await forgetInReasons(tx, user, REMOVED_NAME);
      await this.record(tx, actorId, 'user_anonymized', userId);
      return impact;
    });
  }

  /** RF81: quem saiu da empresa não deixa convite aberto. */
  private async cancelInvitationsSentBy(
    tx: TransactionClient,
    actorId: string,
    inviterId: string,
  ): Promise<void> {
    const open = await tx.invitation.findMany({
      where: { invitedById: inviterId, acceptedAt: null, canceledAt: null },
    });
    for (const { id } of open) {
      await tx.invitation.update({ where: { id }, data: { canceledAt: new Date() } });
      await this.audit.record(
        {
          type: 'automatic',
          area: 'users',
          actorId,
          action: 'invitation_canceled',
          entity: 'invitation',
          entityId: id,
        },
        tx,
      );
    }
  }

  /** Trava antes de ler e confere de novo quem pede. */
  private async lockTarget(tx: TransactionClient, actorId: string, userId: string): Promise<User> {
    await lockMembership(tx);
    const actor = await tx.user.findUnique({ where: { id: actorId } });
    if (actor?.role !== 'admin' || actor.isBlocked) throw new BusinessRuleError('FORBIDDEN_ROLE');
    return this.target(tx, actorId, userId);
  }

  private async target(db: TransactionClient, actorId: string, userId: string): Promise<User> {
    if (actorId === userId) throw new BusinessRuleError('CANNOT_ACT_ON_SELF');
    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user) throw new BusinessRuleError('USER_NOT_FOUND');
    if (user.anonymizedAt) throw new BusinessRuleError('USER_ALREADY_ANONYMIZED');
    // RF07: nenhuma ação sobre contas vale para o administrador.
    if (user.role === 'admin') throw new BusinessRuleError('ADMIN_PROTECTED');
    return user;
  }

  private async impactOf(userId: string): Promise<ImpactItem[]> {
    return [
      ...toImpact(await findFuture(this.prisma, owned(userId))),
      ...toImpact(await findFuture(this.prisma, joined(userId)), 'leave'),
    ];
  }

  /** Trava recursos e pessoas e só então refaz a lista que vale (RNF28). */
  private async cancelBookingsOf(
    tx: TransactionClient,
    actorId: string,
    userId: string,
    reason: string,
  ): Promise<ImpactItem[]> {
    const before = await findFuture(tx, { OR: [owned(userId), joined(userId)] });
    await lockResources(
      tx,
      before.map((one) => one.resourceId),
    );
    await lockPeople(tx, [userId, ...peopleOf(before)]);

    const own = await findFuture(tx, owned(userId));
    const participations = await findFuture(tx, joined(userId));
    await cancelReservations(tx, this.audit, own, {
      actorId,
      reason,
      notification: 'user_blocked',
    });
    await removeParticipation(tx, this.audit, participations, userId, actorId);
    return [...toImpact(own), ...toImpact(participations, 'leave')];
  }

  private record(
    tx: TransactionClient,
    actorId: string,
    action: string,
    entityId: string,
    details?: Record<string, unknown>,
  ): Promise<void> {
    return this.audit.record(
      { type: 'action', area: 'users', actorId, action, entity: 'user', entityId, details },
      tx,
    );
  }
}
