import type { SessionUser } from '../../../common/auth/types';
import { BusinessRuleError } from '../../../common/errors/business-rule.error';
import type { PrismaService } from '../../../common/prisma/prisma.service';
import type { AuditService } from '../../audit/audit.service';
import { projectReservation } from '../projection/agenda';
import { assertParticipantRules, isLastHour } from '../rules/reservation-rules';
import {
  assertCanManage,
  assertNoPersonConflict,
  assertNotBlocked,
  assertParticipantScope,
} from './checks';
import {
  assertOpen,
  describeBooking,
  lockReservation,
  notifyParticipantChanges,
  syncParticipants,
} from './shared';

/** UC15 e RF74: troca a lista de participantes, sem pedir nova aprovação. */
export async function setParticipants(
  prisma: PrismaService,
  audit: AuditService,
  actor: SessionUser,
  reservationId: string,
  requested: string[],
  version: number,
): Promise<void> {
  assertNotBlocked(actor);
  await prisma.transaction(async (tx) => {
    const current = await lockReservation(tx, reservationId, { personIds: requested });
    await assertCanManage(tx, actor, current.ownerId);
    if (current.statusControl.version !== version) {
      throw new BusinessRuleError('VERSION_CONFLICT');
    }
    assertOpen(current);
    const now = new Date();
    if (isLastHour(current.startAt, now)) throw new BusinessRuleError('CHANGE_DEADLINE_PASSED');

    const next = [...new Set(requested)].filter((id) => id !== current.ownerId);
    const entering = next.filter((id) => !current.participantIds.includes(id));
    await assertParticipantScope(tx, actor.id, entering);
    assertParticipantRules(current.resource, next.length);
    await assertNoPersonConflict(tx, entering, current.resource.category, current, reservationId);

    const changes = await syncParticipants(tx, reservationId, current.participantIds, next, now);
    if (changes.added.length + changes.removed.length === 0) return;
    await tx.reservationStatusControl.update({
      where: { reservationId },
      data: { version: { increment: 1 } },
    });
    await projectReservation(tx, reservationId);
    const booking = describeBooking(current.resource.name, current.startAt);
    await notifyParticipantChanges(tx, changes, booking, reservationId);
    await audit.record(
      {
        type: 'action',
        area: 'reservations',
        actorId: actor.id,
        action: 'participants_changed',
        entity: 'reservation',
        entityId: reservationId,
        details: changes,
      },
      tx,
    );
  });
}
