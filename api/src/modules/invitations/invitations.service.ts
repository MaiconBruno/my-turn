import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Prisma, type Invitation, type UserRole } from '@prisma/client';
import { assertTeamScope, currentActor, type Actor } from '../../common/access/access';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService, type TransactionClient } from '../../common/prisma/prisma.service';
import { maskEmail, maskEmailsIn } from '../../common/privacy/mask-email';
import { AuditService } from '../audit/audit.service';
import { toSessionUser, type Authenticated } from '../auth/auth.service';
import { assertStrongPassword, hashPassword } from '../auth/password';
import { MailService } from '../mail/mail.service';
import { lockMembership } from '../reservations/locking/locks';
import { pageArgs, toPaged } from '../../common/pagination/pagination';

/** RF63. */
const VALIDITY_MS = 7 * 24 * 60 * 60 * 1000;

export const hashToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex');

const isDuplicate = (error: unknown): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

const PENDING = { acceptedAt: null, canceledAt: null };

export interface SentInvitation {
  id: string;
  /** Falso quando o SMTP falhou: o convite fica gravado e dá para reenviar (fluxos 6). */
  emailSent: boolean;
}

@Injectable()
export class InvitationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly mail: MailService,
  ) {}

  /** O gerente vê só os convites que enviou, com o e-mail mascarado (RF64, RF82). */
  async listPending(actor: Actor, page?: number) {
    const own = actor.role === 'admin' ? {} : { invitedById: actor.id };
    const where = { ...PENDING, ...own };
    const total = await this.prisma.invitation.count({ where });
    const invitations = await this.prisma.invitation.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      include: { team: true, invitedBy: { select: { name: true } } },
      ...pageArgs(page),
    });
    const items = invitations.map((one) => ({
      id: one.id,
      email: actor.role === 'admin' ? one.email : maskEmail(one.email),
      role: one.role,
      teamName: one.team?.name ?? null,
      invitedByName: one.invitedBy.name,
      expiresAt: one.expiresAt,
      isExpired: one.expiresAt <= new Date(),
    }));
    return toPaged(items, total, page);
  }

  /** UC02, RF03, RF04, RF65. */
  async create(
    actorId: string,
    input: { email: string; role: UserRole; teamId?: string },
  ): Promise<SentInvitation> {
    const { email, role, teamId } = input;
    const token = randomBytes(32).toString('base64url');
    const create = this.prisma.transaction(async (tx) => {
      await this.assertCanInvite(tx, actorId, role, teamId);
      if (teamId && !(await tx.team.findUnique({ where: { id: teamId } }))) {
        throw new BusinessRuleError('TEAM_NOT_FOUND');
      }
      if (await tx.user.findUnique({ where: { email } })) {
        throw new BusinessRuleError('EMAIL_ALREADY_REGISTERED');
      }
      if (await tx.invitation.findFirst({ where: { email, ...PENDING } })) {
        throw new BusinessRuleError('INVITATION_ALREADY_ACTIVE');
      }
      return this.insert(tx, actorId, 'invitation_sent', { email, role, teamId }, token);
    });
    // Dois pedidos ao mesmo tempo: o índice único parcial segura o segundo (arquitetura 5.3).
    const invitation = await create.catch((error: unknown) => {
      throw isDuplicate(error) ? new BusinessRuleError('INVITATION_ALREADY_ACTIVE') : error;
    });
    return this.deliver(actorId, invitation, token);
  }

  /** UC31, RF64: o link anterior deixa de valer. */
  async resend(actorId: string, id: string): Promise<SentInvitation> {
    const token = randomBytes(32).toString('base64url');
    const invitation = await this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      const actor = await currentActor(tx, actorId);
      const old = await this.close(tx, actor, id);
      await this.assertCanInvite(tx, actorId, old.role, old.teamId ?? undefined);
      return this.insert(
        tx,
        actorId,
        'invitation_resent',
        { email: old.email, role: old.role, teamId: old.teamId ?? undefined },
        token,
        // RF64: o convite continua de quem convidou, mesmo quando é o admin que reenvia.
        old.invitedById,
      );
    });
    return this.deliver(actorId, invitation, token);
  }

  async cancel(actor: Actor, id: string): Promise<void> {
    await this.prisma.transaction(async (tx) => {
      await this.close(tx, actor, id);
      await this.record(tx, actor.id, 'invitation_canceled', id);
    });
  }

  async preview(token: string): Promise<{ email: string; role: UserRole }> {
    const { email, role } = await this.findByToken(this.prisma, token);
    return { email, role };
  }

  /** UC03, RF06: cria o usuário e já abre a sessão (fluxos 6). */
  async accept(token: string, name: string, password: string): Promise<Authenticated> {
    assertStrongPassword(password);
    const passwordHash = await hashPassword(password);
    const accept = this.prisma.transaction(async (tx) => {
      await lockMembership(tx);
      const invitation = await this.findByToken(tx, token);
      const { count } = await tx.invitation.updateMany({
        where: { id: invitation.id, ...PENDING },
        data: { acceptedAt: new Date() },
      });
      if (count === 0) throw new BusinessRuleError('INVITATION_INVALID');
      const { email, role, teamId } = invitation;
      const user = await tx.user.create({
        data: {
          name,
          email,
          role,
          passwordHash,
          teamId: role === 'collaborator' ? teamId : null,
        },
      });
      if (role === 'manager' && teamId) {
        await tx.teamManager.create({ data: { teamId, userId: user.id } });
      }
      return user;
    });
    const user = await accept.catch((error: unknown) => {
      throw isDuplicate(error) ? new BusinessRuleError('EMAIL_ALREADY_REGISTERED') : error;
    });
    return { user: toSessionUser(user), sessionVersion: user.sessionVersion };
  }

  private async findByToken(db: TransactionClient, token: string): Promise<Invitation> {
    const invitation = await db.invitation.findFirst({
      where: { tokenHash: hashToken(token), ...PENDING },
    });
    if (!invitation) throw new BusinessRuleError('INVITATION_INVALID');
    if (invitation.expiresAt <= new Date()) throw new BusinessRuleError('INVITATION_EXPIRED');
    return invitation;
  }

  /**
   * RF04, RF05: o gerente só convida colaborador, para uma equipe dele. A trava de membros impede o
   * convite de sair enquanto quem convida perde o nível ou a equipe (RF81).
   */
  private async assertCanInvite(
    tx: TransactionClient,
    actorId: string,
    role: UserRole,
    teamId?: string,
  ): Promise<void> {
    await lockMembership(tx);
    const actor = await currentActor(tx, actorId);
    if (actor.role === 'admin') return;
    if (role !== 'collaborator') throw new BusinessRuleError('MANAGER_INVITE_FORBIDDEN');
    if (!teamId) throw new BusinessRuleError('VALIDATION_ERROR', { fields: ['teamId'] });
    await assertTeamScope(tx, actor, teamId);
  }

  /** Cancela o pendente; a segunda decisão sobre o mesmo convite recebe 409. */
  private async close(tx: TransactionClient, actor: Actor, id: string): Promise<Invitation> {
    const invitation = await tx.invitation.findUnique({ where: { id } });
    if (!invitation) throw new BusinessRuleError('INVITATION_INVALID');
    // RF64: além do admin, só quem convidou.
    if (actor.role !== 'admin' && invitation.invitedById !== actor.id) {
      throw new BusinessRuleError('FORBIDDEN_SCOPE');
    }
    const { count } = await tx.invitation.updateMany({
      where: { id, ...PENDING },
      data: { canceledAt: new Date() },
    });
    if (count === 0) throw new BusinessRuleError('INVITATION_ALREADY_DECIDED');
    return invitation;
  }

  private async insert(
    tx: TransactionClient,
    actorId: string,
    action: string,
    data: { email: string; role: UserRole; teamId?: string },
    token: string,
    invitedById = actorId,
  ): Promise<Invitation> {
    const invitation = await tx.invitation.create({
      data: {
        ...data,
        invitedById,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + VALIDITY_MS),
      },
    });
    await this.record(tx, actorId, action, invitation.id, data);
    return invitation;
  }

  private async deliver(
    actorId: string,
    invitation: Invitation,
    token: string,
  ): Promise<SentInvitation> {
    try {
      await this.mail.sendInvitation(invitation.email, token);
      return { id: invitation.id, emailSent: true };
    } catch (error) {
      await this.audit.record({
        type: 'error',
        area: 'users',
        actorId,
        action: 'invitation_mail_failed',
        entity: 'invitation',
        entityId: invitation.id,
        details: { summary: maskEmailsIn(String(error)) },
      });
      return { id: invitation.id, emailSent: false };
    }
  }

  private record(
    tx: TransactionClient,
    actorId: string,
    action: string,
    entityId: string,
    details?: Record<string, unknown>,
  ): Promise<void> {
    return this.audit.record(
      { type: 'action', area: 'users', actorId, action, entity: 'invitation', entityId, details },
      tx,
    );
  }
}
