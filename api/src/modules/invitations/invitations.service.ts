import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Prisma, type Invitation, type UserRole } from '@prisma/client';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService, type TransactionClient } from '../../common/prisma/prisma.service';
import { maskEmailsIn } from '../../common/privacy/mask-email';
import { AuditService } from '../audit/audit.service';
import { toSessionUser, type Authenticated } from '../auth/auth.service';
import { assertStrongPassword, hashPassword } from '../auth/password';
import { MailService } from '../mail/mail.service';
import { lockMembership } from '../reservations/locking/locks';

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

  async listPending() {
    const invitations = await this.prisma.invitation.findMany({
      where: PENDING,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      include: { team: true, invitedBy: { select: { name: true } } },
    });
    return invitations.map((one) => ({
      id: one.id,
      email: one.email,
      role: one.role,
      teamName: one.team?.name ?? null,
      invitedByName: one.invitedBy.name,
      expiresAt: one.expiresAt,
      isExpired: one.expiresAt <= new Date(),
    }));
  }

  /** UC02, RF03, RF65. */
  async create(
    actorId: string,
    input: { email: string; role: UserRole; teamId?: string },
  ): Promise<SentInvitation> {
    const { email, role, teamId } = input;
    const token = randomBytes(32).toString('base64url');
    const create = this.prisma.transaction(async (tx) => {
      await this.lockInviter(tx, actorId);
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
      await this.lockInviter(tx, actorId);
      const old = await this.close(tx, id);
      return this.insert(
        tx,
        actorId,
        'invitation_resent',
        { email: old.email, role: old.role, teamId: old.teamId ?? undefined },
        token,
      );
    });
    return this.deliver(actorId, invitation, token);
  }

  async cancel(actorId: string, id: string): Promise<void> {
    await this.prisma.transaction(async (tx) => {
      await this.close(tx, id);
      await this.record(tx, actorId, 'invitation_canceled', id);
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
   * Espera quem está mudando pessoas e confere de novo quem convida: sem isso, um convite pedido
   * durante a anonimização do admin ficaria aberto (RF81).
   */
  private async lockInviter(tx: TransactionClient, actorId: string): Promise<void> {
    await lockMembership(tx);
    const actor = await tx.user.findUnique({ where: { id: actorId } });
    if (actor?.role !== 'admin' || actor.anonymizedAt) {
      throw new BusinessRuleError('FORBIDDEN_ROLE');
    }
  }

  /** Cancela o pendente; a segunda decisão sobre o mesmo convite recebe 409. */
  private async close(tx: TransactionClient, id: string): Promise<Invitation> {
    const invitation = await tx.invitation.findUnique({ where: { id } });
    if (!invitation) throw new BusinessRuleError('INVITATION_INVALID');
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
  ): Promise<Invitation> {
    const invitation = await tx.invitation.create({
      data: {
        ...data,
        invitedById: actorId,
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
