import type { SessionUser } from '../../../common/auth/types';
import { BusinessRuleError } from '../../../common/errors/business-rule.error';
import type { PrismaService } from '../../../common/prisma/prisma.service';
import type { AuditService } from '../../audit/audit.service';
import { named, notify } from '../../notifications/notify';
import type { UpdateReservationDto } from '../dto/reservations.dto';
import { projectReservation } from '../projection/agenda';
import {
  assertApprovalWindow,
  assertParticipantRules,
  assertPeriodRules,
  isExclusive,
  isLastHour,
  requiresApproval,
  resolvePeriod,
  resolveQuantity,
} from '../rules/reservation-rules';
import {
  assertActiveLimit,
  assertAvailability,
  assertCanManage,
  assertNoPersonConflict,
  assertNotBlocked,
  assertParticipantScope,
  loadCalendar,
} from './checks';
import type { ReservationResult } from './create-reservation';
import {
  assertOpen,
  describeBooking,
  lockReservation,
  notifyParticipantChanges,
  syncParticipants,
} from './shared';

/** UC17: altera recurso, período, unidades ou participantes até 1 hora antes (RF35). */
export async function updateReservation(
  prisma: PrismaService,
  audit: AuditService,
  actor: SessionUser,
  reservationId: string,
  input: UpdateReservationDto,
): Promise<ReservationResult> {
  assertNotBlocked(actor);
  return prisma.transaction(async (tx) => {
    const current = await lockReservation(tx, reservationId, {
      resourceId: input.resourceId,
      personIds: input.participantIds,
    });
    await assertCanManage(tx, actor, current.ownerId);
    if (current.statusControl.version !== input.version) {
      throw new BusinessRuleError('VERSION_CONFLICT');
    }
    assertOpen(current);
    const now = new Date();
    if (isLastHour(current.startAt, now)) throw new BusinessRuleError('CHANGE_DEADLINE_PASSED');

    const resource = input.resourceId
      ? await tx.resource.findUnique({ where: { id: input.resourceId } })
      : current.resource;
    if (!resource) throw new BusinessRuleError('RESOURCE_NOT_FOUND');
    if (!resource.isActive) throw new BusinessRuleError('RESOURCE_INACTIVE');
    // RF36: reserva que passa por aprovação só é alterada por gerente ou administrador.
    if (
      actor.role === 'collaborator' &&
      (requiresApproval(current.resource) || requiresApproval(resource))
    ) {
      throw new BusinessRuleError('APPROVAL_REQUIRED_TO_CHANGE');
    }

    // Qualquer campo de período conta: meio período é recusado, e não ignorado.
    const moved = [input.startAt, input.endAt, input.startDate, input.endDate].some(Boolean);
    if (!moved && resource.bookingMode !== current.resource.bookingMode) {
      throw new BusinessRuleError('VALIDATION_ERROR', { field: 'period' });
    }
    const period = moved
      ? resolvePeriod(resource.bookingMode, input, now)
      : { startAt: current.startAt, endAt: current.endAt };
    const participantIds = input.participantIds
      ? [...new Set(input.participantIds)].filter((id) => id !== current.ownerId)
      : current.participantIds;
    const quantity = resolveQuantity(resource, input.quantity ?? current.quantity ?? undefined);
    await assertParticipantScope(
      tx,
      actor.id,
      participantIds.filter((id) => !current.participantIds.includes(id)),
    );

    const calendar = await loadCalendar(tx, resource.category);
    // Antecedência vale para data nova: mudar o limite não trava as reservas já feitas (3.5).
    const keptDate =
      period.startAt.getTime() === current.startAt.getTime() &&
      resource.category === current.resource.category;
    const advance = keptDate ? Number.POSITIVE_INFINITY : calendar.maxAdvanceDays;
    assertPeriodRules(resource, period, calendar.hours, advance, now);
    assertParticipantRules(resource, participantIds.length);
    if (resource.category !== current.resource.category) {
      const limit = calendar.maxActiveReservations;
      await assertActiveLimit(tx, current.owner, resource.category, limit, now);
    }
    await assertAvailability(tx, resource, period, quantity, reservationId);
    await assertNoPersonConflict(
      tx,
      [current.ownerId, ...participantIds],
      resource.category,
      period,
      reservationId,
    );

    // A aprovação continua valendo; sem exigência de aprovação, o pedido pendente se confirma.
    const status = requiresApproval(resource) ? current.statusControl.status : 'confirmed';
    assertApprovalWindow(status, period.startAt, now);
    await tx.reservation.update({
      where: { id: reservationId },
      data: { resourceId: resource.id, quantity, ...period },
    });
    const { version } = await tx.reservationStatusControl.update({
      where: { reservationId },
      data: {
        resourceId: resource.id,
        periodStart: period.startAt,
        periodEnd: period.endAt,
        isExclusive: isExclusive(resource.category),
        status,
        version: { increment: 1 },
      },
    });
    const changes = await syncParticipants(
      tx,
      reservationId,
      current.participantIds,
      participantIds,
      now,
    );
    await projectReservation(tx, reservationId);

    const booking = describeBooking(resource.name, period.startAt);
    await notifyParticipantChanges(tx, changes, booking, reservationId);
    // RF37: quem não fez a alteração fica sabendo dela.
    const kept = participantIds.filter((id) => !changes.added.includes(id));
    await notify(
      tx,
      [current.ownerId, ...kept].filter((id) => id !== actor.id),
      'reservation_changed',
      `${actor.name} alterou a reserva: ${booking}.`,
      { reservationId, ...named(actor) },
    );
    await audit.record(
      {
        type: 'action',
        area: 'reservations',
        actorId: actor.id,
        action: 'reservation_updated',
        entity: 'reservation',
        entityId: reservationId,
        details: {
          resourceId: resource.id,
          startAt: period.startAt.toISOString(),
          endAt: period.endAt.toISOString(),
          added: changes.added,
          removed: changes.removed,
        },
      },
      tx,
    );
    return { id: reservationId, status, version };
  });
}
