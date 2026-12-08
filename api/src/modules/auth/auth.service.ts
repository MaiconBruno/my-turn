import { Injectable } from '@nestjs/common';
import { Prisma, type User } from '@prisma/client';
import type { SessionUser } from '../../common/auth/types';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { assertStrongPassword, hashPassword, verifyPassword } from './password';

/** Hash de um texto aleatório: e-mail inexistente demora o mesmo que senha errada. */
const DUMMY_HASH = '$2b$12$veagZrtCYzzTEz48bJy48ezhf5xUYHvWdAn5zdhy8Vd1rbE6aBGei';

export interface Authenticated {
  user: SessionUser;
  sessionVersion: number;
}

export function toSessionUser(user: User): SessionUser {
  const { id, name, email, role, isBlocked, mustChangePassword } = user;
  return { id, name, email, role, isBlocked, mustChangePassword };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  /** UC01, RF01. Login não é registrado na auditoria (RF77). */
  async login(email: string, password: string): Promise<Authenticated> {
    const user = await this.prisma.user.findUnique({ where: { email: email.trim() } });
    const matches = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !matches || user.anonymizedAt) {
      throw new BusinessRuleError('INVALID_CREDENTIALS');
    }
    return { user: toSessionUser(user), sessionVersion: user.sessionVersion };
  }

  /**
   * RF47: troca a senha provisória. Não pede a senha atual, por isso só vale enquanto a troca
   * obrigatória estiver pendente; a troca pelo perfil exige a atual (RNF26).
   */
  async changeRequiredPassword(userId: string, newPassword: string): Promise<Authenticated> {
    assertStrongPassword(newPassword);
    const current = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (!current.mustChangePassword) throw new BusinessRuleError('FORBIDDEN_ROLE');
    if (await verifyPassword(newPassword, current.passwordHash)) {
      throw new BusinessRuleError('PASSWORD_SAME_AS_CURRENT');
    }
    const passwordHash = await hashPassword(newPassword);

    const change = this.prisma.transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId, mustChangePassword: true },
        data: { passwordHash, mustChangePassword: false, sessionVersion: { increment: 1 } },
      });
      await this.audit.record(
        {
          type: 'action',
          area: 'users',
          actorId: userId,
          action: 'password_changed',
          entity: 'user',
          entityId: userId,
        },
        tx,
      );
      return user;
    });
    // Outra requisição trocou a senha no meio do caminho: esta sessão já foi encerrada.
    const updated = await change.catch((error: unknown) => {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new BusinessRuleError('SESSION_REVOKED');
      }
      throw error;
    });
    return { user: toSessionUser(updated), sessionVersion: updated.sessionVersion };
  }
}
