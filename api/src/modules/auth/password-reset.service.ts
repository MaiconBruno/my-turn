import { randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { PasswordReset, User } from '@prisma/client';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService } from '../../common/prisma/prisma.service';
import { maskEmailsIn } from '../../common/privacy/mask-email';
import { AuditService } from '../audit/audit.service';
import { hashToken } from '../invitations/invitations.service';
import { MailService } from '../mail/mail.service';
import { assertStrongPassword, hashPassword, verifyPassword } from './password';

/** Casos de uso 3.1: o link vale 1 hora. */
export const RESET_VALIDITY_MS = 60 * 60 * 1000;

@Injectable()
export class PasswordResetService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly mail: MailService,
  ) {}

  /**
   * UC24, RF48. A resposta é a mesma exista ou não o e-mail: nada é lançado e o envio não é
   * aguardado, para que nem o tempo de resposta revele quem tem conta.
   */
  async request(email: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email: email.trim() } });
    if (!user || user.anonymizedAt) return;
    const token = randomBytes(32).toString('base64url');
    await this.prisma.transaction(async (tx) => {
      // O pedido novo invalida os links anteriores da mesma pessoa.
      await tx.passwordReset.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      await tx.passwordReset.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + RESET_VALIDITY_MS),
        },
      });
    });
    void this.deliver(user, token);
  }

  async check(token: string): Promise<void> {
    await this.find(token);
  }

  /** UC24, RF49, RNF26: grava a senha nova e encerra as sessões abertas. */
  async reset(token: string, newPassword: string): Promise<void> {
    const reset = await this.find(token);
    assertStrongPassword(newPassword);
    if (await verifyPassword(newPassword, reset.user.passwordHash)) {
      throw new BusinessRuleError('PASSWORD_SAME_AS_CURRENT');
    }
    const passwordHash = await hashPassword(newPassword);
    await this.prisma.transaction(async (tx) => {
      // Uso único: de dois envios simultâneos, só um encontra o link ainda aberto.
      const used = await tx.passwordReset.updateMany({
        where: { id: reset.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (used.count === 0) throw new BusinessRuleError('RESET_TOKEN_INVALID');
      await tx.passwordReset.updateMany({
        where: { userId: reset.userId, usedAt: null },
        data: { usedAt: new Date() },
      });
      await tx.user.update({
        where: { id: reset.userId },
        data: { passwordHash, mustChangePassword: false, sessionVersion: { increment: 1 } },
      });
      await this.audit.record(
        {
          type: 'action',
          area: 'users',
          actorId: reset.userId,
          action: 'password_changed',
          entity: 'user',
          entityId: reset.userId,
        },
        tx,
      );
    });
  }

  private async find(token: string): Promise<PasswordReset & { user: User }> {
    const reset = await this.prisma.passwordReset.findFirst({
      where: { tokenHash: hashToken(token) },
      include: { user: true },
    });
    if (!reset || reset.usedAt || reset.user.anonymizedAt) {
      throw new BusinessRuleError('RESET_TOKEN_INVALID');
    }
    if (reset.expiresAt <= new Date()) throw new BusinessRuleError('RESET_TOKEN_EXPIRED');
    return reset;
  }

  private async deliver(user: User, token: string): Promise<void> {
    try {
      await this.mail.sendPasswordReset(user.email, token);
    } catch (error) {
      await this.audit.record({
        type: 'error',
        area: 'users',
        actorId: user.id,
        action: 'password_reset_email_failed',
        entity: 'user',
        entityId: user.id,
        details: { summary: maskEmailsIn(String(error)) },
      });
    }
  }
}
