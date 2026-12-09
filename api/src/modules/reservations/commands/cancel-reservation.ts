import type { SessionUser } from '../../../common/auth/types';
import { BusinessRuleError } from '../../../common/errors/business-rule.error';
import type { PrismaService } from '../../../common/prisma/prisma.service';
import type { AuditService } from '../../audit/audit.service';
import { named, notify } from '../../notifications/notify';
import { projectReservation } from '../projection/agenda';
import { assertCanManage, assertNotBlocked, isPrivileged } from './checks';
import { assertOpen, describeBooking, lockReservation } from './shared';

/** UC18 e RF75: o dono cancela até o início; gerente e admin, até o fim. */
export async function cancelReservation(
  prisma: PrismaService,
  audit: AuditService,
  actor: SessionUser,
  reservationId: string,
  reason?: string,
): Promise<void> {
  assertNotBlocked(actor);
  await prisma.transaction(async (tx) => {
    const current = await lockReservation(tx, reservationId);
    await assertCanManage(tx, actor, current.ownerId);
    assertOpen(current);
    const limit = (await isPrivileged(tx, actor, current.ownerId))
      ? current.endAt
      : current.startAt;
    if (new Date() >= limit) throw new BusinessRuleError('CANCEL_DEADLINE_PASSED');

    await tx.reservationStatusControl.update({
      where: { reservationId },
      data: {
        status: 'canceled',
        statusReason: reason ?? null,
        occupiesSlot: false,
        version: { increment: 1 },
      },
    });
    await projectReservation(tx, reservationId);

    const booking = describeBooking(current.resource.name, current.startAt);
    await notify(
      tx,
      [current.ownerId, ...current.participantIds].filter((id) => id !== actor.id),
      'reservation_canceled',
      `${actor.name} cancelou a reserva de ${booking}.${reason ? ` Motivo: ${reason}` : ''}`,
      { reservationId, ...named(actor) },
    );
    await audit.record(
      {
        type: 'action',
        area: 'reservations',
        actorId: actor.id,
        action: 'reservation_canceled',
        entity: 'reservation',
        entityId: reservationId,
        details: { ownerId: current.ownerId, reason: reason ?? null },
      },
      tx,
    );
  });
}
