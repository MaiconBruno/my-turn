import type { TransactionClient } from '../../../common/prisma/prisma.service';

/**
 * Reescreve a linha da agenda a partir das tabelas de escrita (ADR 0004). Roda na mesma
 * transação do comando: fora dela a agenda mostraria um horário livre que não existe.
 */
export async function projectReservation(
  tx: TransactionClient,
  reservationId: string,
): Promise<void> {
  const reservation = await tx.reservation.findUniqueOrThrow({
    where: { id: reservationId },
    include: {
      resource: true,
      owner: { select: { name: true, teamId: true } },
      statusControl: true,
      participants: { where: { leftAt: null }, select: { userId: true } },
    },
  });
  const row = {
    resourceId: reservation.resourceId,
    resourceName: reservation.resource.name,
    category: reservation.resource.category,
    startAt: reservation.startAt,
    endAt: reservation.endAt,
    status: reservation.statusControl?.status ?? 'canceled',
    ownerId: reservation.ownerId,
    ownerName: reservation.owner.name,
    teamId: reservation.owner.teamId,
    participantIds: reservation.participants.map((participant) => participant.userId),
  };
  await tx.reservationAgendaView.upsert({
    where: { reservationId },
    create: { reservationId, ...row },
    update: row,
  });
}
