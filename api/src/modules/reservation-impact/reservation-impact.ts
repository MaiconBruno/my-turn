import type { NotificationType, Prisma, ReservationStatus } from '@prisma/client';
import { describeInstant } from '../../common/time/time';
import type { TransactionClient } from '../../common/prisma/prisma.service';
import type { AuditService } from '../audit/audit.service';
import { notify } from '../notifications/notify';

const INCLUDE = {
  resource: true,
  owner: { select: { id: true, name: true, teamId: true } },
  statusControl: true,
  participants: { where: { leftAt: null } },
} satisfies Prisma.ReservationInclude;

export type AffectedReservation = Prisma.ReservationGetPayload<{ include: typeof INCLUDE }>;

export interface ImpactItem {
  reservationId: string;
  resourceName: string;
  ownerName: string;
  startAt: Date;
  endAt: Date;
  status: ReservationStatus | undefined;
  /** `leave`: a reserva continua, só a participação da pessoa sai. */
  effect: 'cancel' | 'leave';
}

/** Só as futuras: a que está em andamento segue até o término (RF08, RF18). */
export function findFuture(
  db: TransactionClient,
  where: Prisma.ReservationWhereInput,
): Promise<AffectedReservation[]> {
  return db.reservation.findMany({
    where: {
      ...where,
      startAt: { gt: new Date() },
      statusControl: { status: { in: ['pending', 'confirmed'] } },
    },
    include: INCLUDE,
    orderBy: [{ startAt: 'asc' }, { createdAt: 'asc' }],
  });
}

/** As que já começaram e ainda não terminaram: ocupam o recurso, mas não são canceladas. */
export function findOngoing(
  db: TransactionClient,
  resourceId: string,
): Promise<AffectedReservation[]> {
  const now = new Date();
  return db.reservation.findMany({
    where: {
      resourceId,
      startAt: { lte: now },
      endAt: { gt: now },
      statusControl: { status: { in: ['pending', 'confirmed'] } },
    },
    include: INCLUDE,
  });
}

export const peopleOf = (reservations: AffectedReservation[]): string[] =>
  reservations.flatMap((one) => [one.ownerId, ...one.participants.map((p) => p.userId)]);

export const toImpact = (
  reservations: AffectedReservation[],
  effect: ImpactItem['effect'] = 'cancel',
): ImpactItem[] =>
  reservations.map((one) => ({
    reservationId: one.id,
    resourceName: one.resource.name,
    ownerName: one.owner.name,
    startAt: one.startAt,
    endAt: one.endAt,
    status: one.statusControl?.status,
    effect,
  }));

export interface Cause {
  actorId: string;
  /** Motivo gravado na reserva e mostrado no aviso. */
  reason: string;
  notification: NotificationType;
}

/** Uma notificação por pessoa, juntando as reservas dela. */
async function warn(
  tx: TransactionClient,
  reservations: AffectedReservation[],
  recipientsOf: (one: AffectedReservation) => string[],
  type: NotificationType,
  summary: (list: string) => string,
): Promise<void> {
  const byPerson = new Map<string, AffectedReservation[]>();
  for (const one of reservations) {
    for (const userId of new Set(recipientsOf(one))) {
      byPerson.set(userId, [...(byPerson.get(userId) ?? []), one]);
    }
  }
  for (const [userId, own] of byPerson) {
    const list = own
      .map((one) => `${one.resource.name} em ${describeInstant(one.startAt)}`)
      .join('; ');
    await notify(tx, [userId], type, summary(list), {
      reservationIds: own.map((one) => one.id),
    });
  }
}

/** Cancela, atualiza a agenda, avisa e audita, tudo na transação da causa (fluxos 5). */
export async function cancelReservations(
  tx: TransactionClient,
  audit: AuditService,
  reservations: AffectedReservation[],
  cause: Cause,
): Promise<void> {
  for (const one of reservations) {
    await tx.reservationStatusControl.update({
      where: { reservationId: one.id },
      data: {
        status: 'canceled',
        statusReason: cause.reason,
        occupiesSlot: false,
        version: { increment: 1 },
      },
    });
    await tx.reservationAgendaView.updateMany({
      where: { reservationId: one.id },
      data: { status: 'canceled' },
    });
    await audit.record(
      {
        type: 'automatic',
        area: 'reservations',
        actorId: cause.actorId,
        action: 'reservation_canceled',
        entity: 'reservation',
        entityId: one.id,
        details: { reason: cause.reason },
      },
      tx,
    );
  }
  await warn(
    tx,
    reservations,
    (one) => peopleOf([one]),
    cause.notification,
    (list) => `${cause.reason}. Reservas canceladas: ${list}.`,
  );
}

/** Tira a pessoa das reservas de outras pessoas, avisando os donos (RF08). */
export async function removeParticipation(
  tx: TransactionClient,
  audit: AuditService,
  reservations: AffectedReservation[],
  userId: string,
  actorId: string,
): Promise<void> {
  for (const one of reservations) {
    await tx.reservationParticipant.update({
      where: { reservationId_userId: { reservationId: one.id, userId } },
      data: { leftAt: new Date() },
    });
    await tx.reservationAgendaView.updateMany({
      where: { reservationId: one.id },
      data: {
        participantIds: one.participants.map((p) => p.userId).filter((id) => id !== userId),
      },
    });
    await audit.record(
      {
        type: 'automatic',
        area: 'reservations',
        actorId,
        action: 'participant_removed',
        entity: 'reservation',
        entityId: one.id,
        details: { userId },
      },
      tx,
    );
  }
  await warn(
    tx,
    reservations,
    (one) => [one.ownerId],
    'participant_removed',
    (list) => `Um participante saiu das suas reservas: ${list}.`,
  );
}
