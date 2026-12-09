import type { OccupancyMode, ResourceCategory, UserRole } from '@prisma/client';
import { canActOnUser, canAddParticipant } from '../../../common/access/access';
import type { SessionUser } from '../../../common/auth/types';
import { BusinessRuleError } from '../../../common/errors/business-rule.error';
import type { TransactionClient } from '../../../common/prisma/prisma.service';
import { fromTimeColumn } from '../../../common/time/time';
import type { OpeningDto } from '../../settings/dto/settings.dto';
import { capacityOf, isExclusive, peakUnits, type Period } from '../rules/reservation-rules';

/** RF80: usuário bloqueado consulta, mas não faz nenhuma ação sobre reserva. */
export function assertNotBlocked(person: { isBlocked: boolean }): void {
  if (person.isBlocked) throw new BusinessRuleError('USER_BLOCKED');
}

/** Dono, admin ou gerente da equipe do dono. */
export async function assertCanManage(
  tx: TransactionClient,
  actor: SessionUser,
  ownerId: string,
): Promise<void> {
  if (actor.id === ownerId || (await isPrivileged(tx, actor, ownerId))) return;
  throw new BusinessRuleError('FORBIDDEN_SCOPE');
}

export async function isPrivileged(
  tx: TransactionClient,
  actor: SessionUser,
  ownerId: string,
): Promise<boolean> {
  if (actor.role === 'admin') return true;
  return actor.role === 'manager' && (await canActOnUser(tx, actor.id, ownerId));
}

/** RF59 e RF80: quem entra está no alcance de quem inclui e pode participar de reservas. */
export async function assertParticipantScope(
  tx: TransactionClient,
  actorId: string,
  participantIds: string[],
): Promise<void> {
  for (const participantId of participantIds) {
    if (!(await canAddParticipant(tx, actorId, participantId))) {
      throw new BusinessRuleError('PARTICIPANT_OUT_OF_SCOPE');
    }
  }
  const available = await tx.user.count({
    where: { id: { in: participantIds }, isBlocked: false, anonymizedAt: null },
  });
  if (available < participantIds.length) throw new BusinessRuleError('PARTICIPANT_UNAVAILABLE');
}

export async function loadCalendar(
  tx: TransactionClient,
  category: ResourceCategory,
): Promise<{ hours: OpeningDto[]; maxAdvanceDays: number; maxActiveReservations: number }> {
  const days = await tx.businessHours.findMany();
  const rules = await tx.categoryRules.findUniqueOrThrow({ where: { category } });
  return {
    hours: days.map((day) => ({
      weekday: day.weekday,
      opensAt: fromTimeColumn(day.opensAt),
      closesAt: fromTimeColumn(day.closesAt),
    })),
    maxAdvanceDays: rules.maxAdvanceDays,
    maxActiveReservations: rules.maxActiveReservations,
  };
}

/** RF25: limite de reservas futuras ou em andamento por categoria. O admin não tem limite. */
export async function assertActiveLimit(
  tx: TransactionClient,
  owner: { id: string; role: UserRole },
  category: ResourceCategory,
  limit: number,
  now: Date,
): Promise<void> {
  if (owner.role === 'admin') return;
  const active = await tx.reservationStatusControl.count({
    where: {
      occupiesSlot: true,
      periodEnd: { gt: now },
      reservation: { ownerId: owner.id, resource: { category } },
    },
  });
  if (active >= limit) throw new BusinessRuleError('ACTIVE_LIMIT_REACHED');
}

const overlapping = (period: Period, ignoreId?: string) => ({
  occupiesSlot: true,
  periodStart: { lt: period.endAt },
  periodEnd: { gt: period.startAt },
  reservationId: ignoreId ? { not: ignoreId } : undefined,
});

/** RF26, RF27 e RF87: recurso exclusivo não se sobrepõe; equipamento soma unidades e mesa soma lugares. */
export async function assertAvailability(
  tx: TransactionClient,
  resource: {
    id: string;
    category: ResourceCategory;
    occupancyMode: OccupancyMode;
    capacity: number | null;
    quantity: number | null;
  },
  period: Period,
  quantity: number | null,
  ignoreId?: string,
): Promise<void> {
  const taken = await tx.reservationStatusControl.findMany({
    where: { resourceId: resource.id, ...overlapping(period, ignoreId) },
    include: { reservation: { select: { quantity: true } } },
  });
  if (isExclusive(resource)) {
    if (taken.length > 0) throw new BusinessRuleError('SLOT_UNAVAILABLE');
    return;
  }
  const units = taken.map((item) => ({
    startAt: item.periodStart,
    endAt: item.periodEnd,
    quantity: item.reservation.quantity ?? 1,
  }));
  if (peakUnits(units, period) + (quantity ?? 1) > capacityOf(resource)) {
    throw new BusinessRuleError(
      resource.category === 'equipment' ? 'NO_UNITS_AVAILABLE' : 'NO_SEATS_AVAILABLE',
    );
  }
}

/**
 * RF26 e RF33: a mesma pessoa não está em duas salas, estações ou veículos ao mesmo tempo. Lugar de
 * mesa compartilhada conta como estação: o que decide é a categoria, não o modo de ocupação.
 */
export async function assertNoPersonConflict(
  tx: TransactionClient,
  personIds: string[],
  category: ResourceCategory,
  period: Period,
  ignoreId?: string,
): Promise<void> {
  if (category === 'equipment' || personIds.length === 0) return;
  const conflict = await tx.reservationStatusControl.findFirst({
    where: {
      ...overlapping(period, ignoreId),
      reservation: {
        resource: { category: { not: 'equipment' } },
        OR: [
          { ownerId: { in: personIds } },
          { participants: { some: { userId: { in: personIds }, leftAt: null } } },
        ],
      },
    },
  });
  if (conflict) throw new BusinessRuleError('PERSON_CONFLICT');
}
