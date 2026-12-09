import type { Prisma, ReservationStatus } from '@prisma/client';
import { BusinessRuleError } from '../../../common/errors/business-rule.error';
import type { TransactionClient } from '../../../common/prisma/prisma.service';
import { describeInstant } from '../../../common/time/time';
import { notify } from '../../notifications/notify';
import { lockMembershipShared, lockPeople, lockResources } from '../locking/locks';

const INCLUDE = {
  resource: true,
  owner: { select: { id: true, name: true, role: true, teamId: true, isBlocked: true } },
  statusControl: true,
  participants: { where: { leftAt: null }, select: { userId: true } },
} satisfies Prisma.ReservationInclude;

export type CommandReservation = Prisma.ReservationGetPayload<{ include: typeof INCLUDE }> & {
  statusControl: { status: ReservationStatus; version: number };
  participantIds: string[];
};

/**
 * Trava na ordem fixa (equipes → recursos → pessoas) e só então relê a reserva, para decidir
 * sobre um estado que ninguém mais altera.
 */
export async function lockReservation(
  tx: TransactionClient,
  reservationId: string,
  extra: { resourceId?: string; personIds?: string[] } = {},
): Promise<CommandReservation> {
  await lockMembershipShared(tx);
  const target = await tx.reservation.findUnique({
    where: { id: reservationId },
    include: INCLUDE,
  });
  if (!target) throw new BusinessRuleError('RESERVATION_NOT_FOUND');
  const resourceIds = [target.resourceId, extra.resourceId ?? target.resourceId];
  await lockResources(tx, resourceIds);
  await lockPeople(tx, [
    target.ownerId,
    ...target.participants.map((participant) => participant.userId),
    ...(extra.personIds ?? []),
  ]);
  const current = await tx.reservation.findUniqueOrThrow({
    where: { id: reservationId },
    include: INCLUDE,
  });
  return {
    ...current,
    participantIds: current.participants.map((participant) => participant.userId),
  } as CommandReservation;
}

/** Reserva recusada ou cancelada não recebe mais comando. */
export function assertOpen(reservation: CommandReservation): void {
  const { status } = reservation.statusControl;
  if (status !== 'pending' && status !== 'confirmed') {
    throw new BusinessRuleError('RESERVATION_ALREADY_DECIDED', { status });
  }
}

/** Grava quem entrou e quem saiu; quem volta reaproveita a mesma linha. */
export async function syncParticipants(
  tx: TransactionClient,
  reservationId: string,
  current: string[],
  next: string[],
  now: Date,
): Promise<{ added: string[]; removed: string[] }> {
  const added = next.filter((id) => !current.includes(id));
  const removed = current.filter((id) => !next.includes(id));
  if (removed.length > 0) {
    await tx.reservationParticipant.updateMany({
      where: { reservationId, userId: { in: removed } },
      data: { leftAt: now },
    });
  }
  for (const userId of added) {
    await tx.reservationParticipant.upsert({
      where: { reservationId_userId: { reservationId, userId } },
      create: { reservationId, userId },
      update: { leftAt: null, addedAt: now },
    });
  }
  return { added, removed };
}

export const describeBooking = (resourceName: string, startAt: Date): string =>
  `${resourceName} em ${describeInstant(startAt)}`;

export async function notifyParticipantChanges(
  tx: TransactionClient,
  changes: { added: string[]; removed: string[] },
  booking: string,
  reservationId: string,
): Promise<void> {
  await notify(
    tx,
    changes.added,
    'participant_added',
    `Você foi incluído na reserva de ${booking}.`,
    { reservationId },
  );
  await notify(
    tx,
    changes.removed,
    'participant_removed',
    `Você foi removido da reserva de ${booking}.`,
    { reservationId },
  );
}

/** RF84: quem aprova são os gerentes da equipe do dono; sem eles, o administrador. */
export async function approversOf(tx: TransactionClient, teamId: string | null): Promise<string[]> {
  const managers = teamId
    ? await tx.teamManager.findMany({
        where: { teamId, user: { isBlocked: false } },
        select: { userId: true },
      })
    : [];
  if (managers.length > 0) return managers.map((manager) => manager.userId);
  const admins = await tx.user.findMany({
    where: { role: 'admin', isBlocked: false, anonymizedAt: null },
    select: { id: true },
  });
  return admins.map((admin) => admin.id);
}
