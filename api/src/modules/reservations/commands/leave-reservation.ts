import type { SessionUser } from '../../../common/auth/types';
import { BusinessRuleError } from '../../../common/errors/business-rule.error';
import type { PrismaService } from '../../../common/prisma/prisma.service';
import type { AuditService } from '../../audit/audit.service';
import { named, notify } from '../../notifications/notify';
import { projectReservation } from '../projection/agenda';
import { isLastHour } from '../rules/reservation-rules';
import { assertNotBlocked } from './checks';
import { assertOpen, describeBooking, lockReservation, syncParticipants } from './shared';

/** UC19 e RF34: o participante sai até 1 hora antes do início. */
export async function leaveReservation(
  prisma: PrismaService,
  audit: AuditService,
  actor: SessionUser,
  reservationId: string,
): Promise<void> {
  assertNotBlocked(actor);
  await prisma.transaction(async (tx) => {
    const current = await lockReservation(tx, reservationId);
    if (!current.participantIds.includes(actor.id)) {
      throw new BusinessRuleError('NOT_A_PARTICIPANT');
    }
    assertOpen(current);
    const now = new Date();
    if (isLastHour(current.startAt, now)) throw new BusinessRuleError('LEAVE_DEADLINE_PASSED');

    const remaining = current.participantIds.filter((id) => id !== actor.id);
    await syncParticipants(tx, reservationId, current.participantIds, remaining, now);
    await tx.reservationStatusControl.update({
      where: { reservationId },
      data: { version: { increment: 1 } },
    });
    await projectReservation(tx, reservationId);
    await notify(
      tx,
      [current.ownerId],
      'participant_removed',
      `${actor.name} saiu da reserva de ${describeBooking(current.resource.name, current.startAt)}.`,
      { reservationId, ...named(actor) },
    );
    await audit.record(
      {
        type: 'action',
        area: 'reservations',
        actorId: actor.id,
        action: 'participant_left',
        entity: 'reservation',
        entityId: reservationId,
        details: { userId: actor.id },
      },
      tx,
    );
  });
}
