import { Injectable } from '@nestjs/common';
import type { UserRole } from '@prisma/client';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { lockPeople } from '../reservations/locking/locks';
import { assertStrongPassword, hashPassword, verifyPassword } from '../auth/password';

export interface Profile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isBlocked: boolean;
  teamName: string | null;
}

@Injectable()
export class ProfileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async read(userId: string): Promise<Profile> {
    const { id, name, email, role, isBlocked, team } = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { team: true },
    });
    return { id, name, email, role, isBlocked, teamName: team?.name ?? null };
  }

  /** UC33, RF66: o nome também aparece nas agendas, então a projeção muda junto. */
  async rename(userId: string, name: string): Promise<void> {
    await this.prisma.transaction(async (tx) => {
      // Sem a trava, uma reserva criada ao mesmo tempo projetaria o nome antigo.
      await lockPeople(tx, [userId]);
      await tx.user.update({ where: { id: userId }, data: { name } });
      await tx.reservationAgendaView.updateMany({
        where: { ownerId: userId },
        data: { ownerName: name },
      });
      await this.audit.record(
        {
          type: 'action',
          area: 'users',
          actorId: userId,
          action: 'profile_updated',
          entity: 'user',
          entityId: userId,
        },
        tx,
      );
    });
  }

  /** UC33, RNF26: devolve a nova versão de sessão para renovar o cookie de quem trocou. */
  async changePassword(userId: string, current: string, next: string): Promise<number> {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (!(await verifyPassword(current, user.passwordHash))) {
      throw new BusinessRuleError('CURRENT_PASSWORD_INVALID');
    }
    assertStrongPassword(next);
    if (await verifyPassword(next, user.passwordHash)) {
      throw new BusinessRuleError('PASSWORD_SAME_AS_CURRENT');
    }
    const passwordHash = await hashPassword(next);
    return this.prisma.transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: userId },
        data: { passwordHash, sessionVersion: { increment: 1 } },
      });
      // Link de redefinição pedido antes da troca deixa de valer (RNF26).
      await tx.passwordReset.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: new Date() },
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
      return updated.sessionVersion;
    });
  }
}
