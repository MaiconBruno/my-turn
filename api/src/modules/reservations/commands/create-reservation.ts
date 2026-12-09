import type { ReservationStatus } from '@prisma/client';
import type { SessionUser } from '../../../common/auth/types';
import { BusinessRuleError } from '../../../common/errors/business-rule.error';
import type { PrismaService, TransactionClient } from '../../../common/prisma/prisma.service';
import type { AuditService } from '../../audit/audit.service';
import { named, notify } from '../../notifications/notify';
import type { CreateReservationDto } from '../dto/reservations.dto';
import { lockMembershipShared, lockPeople, lockResources } from '../locking/locks';
import { projectReservation } from '../projection/agenda';
import {
  assertApprovalWindow,
  assertParticipantRules,
  assertPeriodRules,
  isExclusive,
  requiresApproval,
  resolvePeriod,
  resolveQuantity,
} from '../rules/reservation-rules';
import {
  assertActiveLimit,
  assertAvailability,
  assertNoPersonConflict,
  assertNotBlocked,
  assertParticipantScope,
  isPrivileged,
  loadCalendar,
} from './checks';
import { approversOf, describeBooking, notifyParticipantChanges } from './shared';

export interface ReservationResult {
  id: string;
  status: ReservationStatus;
  version: number;
}

/** UC14: cria a reserva numa só transação, com projeção, avisos e auditoria. */
export async function createReservation(
  prisma: PrismaService,
  audit: AuditService,
  actor: SessionUser,
  input: CreateReservationDto,
): Promise<ReservationResult> {
  assertNotBlocked(actor);
  const repeated = await findByCommand(prisma, actor, input.commandId);
  if (repeated) return repeated;

  return prisma.transaction(async (tx) => {
    const ownerId = input.ownerId ?? actor.id;
    const participantIds = [...new Set(input.participantIds ?? [])].filter((id) => id !== ownerId);
    await lockMembershipShared(tx);
    await lockResources(tx, [input.resourceId]);
    await lockPeople(tx, [ownerId, ...participantIds]);
    // O mesmo pedido repetido ao mesmo tempo esperou a trava: a primeira cópia já gravou.
    const concurrent = await findByCommand(tx, actor, input.commandId);
    if (concurrent) return concurrent;

    const resource = await tx.resource.findUnique({ where: { id: input.resourceId } });
    if (!resource) throw new BusinessRuleError('RESOURCE_NOT_FOUND');
    if (!resource.isActive) throw new BusinessRuleError('RESOURCE_INACTIVE');
    const owner = await tx.user.findFirst({ where: { id: ownerId, anonymizedAt: null } });
    if (!owner || (ownerId !== actor.id && !(await isPrivileged(tx, actor, ownerId)))) {
      throw new BusinessRuleError('FORBIDDEN_SCOPE');
    }
    assertNotBlocked(owner);
    await assertParticipantScope(tx, actor.id, participantIds);

    const now = new Date();
    const period = resolvePeriod(resource.bookingMode, input, now);
    const quantity = resolveQuantity(resource, input.quantity);
    const calendar = await loadCalendar(tx, resource.category);
    assertPeriodRules(resource, period, calendar.hours, calendar.maxAdvanceDays, now);
    assertParticipantRules(resource, participantIds.length);
    await assertActiveLimit(tx, owner, resource.category, calendar.maxActiveReservations, now);
    await assertAvailability(tx, resource, period, quantity);
    await assertNoPersonConflict(tx, [ownerId, ...participantIds], resource.category, period);

    // RF28 e RF30: gerente e administrador já nascem aprovados.
    const status =
      requiresApproval(resource) && actor.role === 'collaborator' ? 'pending' : 'confirmed';
    assertApprovalWindow(status, period.startAt, now);
    const { id } = await tx.reservation.create({
      data: {
        resourceId: resource.id,
        ownerId,
        createdById: actor.id,
        quantity,
        ...period,
        participants: { create: participantIds.map((userId) => ({ userId })) },
        statusControl: {
          create: {
            resourceId: resource.id,
            periodStart: period.startAt,
            periodEnd: period.endAt,
            status,
            occupiesSlot: true,
            isExclusive: isExclusive(resource.category),
            commandId: input.commandId,
          },
        },
      },
    });
    await projectReservation(tx, id);

    const booking = describeBooking(resource.name, period.startAt);
    if (status === 'pending') {
      await notify(
        tx,
        await approversOf(tx, owner.teamId),
        'approval_requested',
        `${owner.name} pediu aprovação para ${booking}.`,
        { reservationId: id, ...named(owner) },
      );
    }
    if (ownerId !== actor.id) {
      await notify(
        tx,
        [ownerId],
        'reservation_changed',
        `${actor.name} reservou ${booking} em seu nome.`,
        { reservationId: id, ...named(actor) },
      );
    }
    await notifyParticipantChanges(tx, { added: participantIds, removed: [] }, booking, id);
    await audit.record(
      {
        type: 'action',
        area: 'reservations',
        actorId: actor.id,
        action: 'reservation_created',
        entity: 'reservation',
        entityId: id,
        details: { resourceId: resource.id, ownerId, status, participantIds },
      },
      tx,
    );
    return { id, status, version: 1 };
  });
}

/** RNF07: o mesmo `command_id` devolve o resultado anterior e não cria nada. */
async function findByCommand(
  db: TransactionClient,
  actor: SessionUser,
  commandId: string,
): Promise<ReservationResult | null> {
  const control = await db.reservationStatusControl.findUnique({
    where: { commandId },
    include: { reservation: { select: { createdById: true } } },
  });
  if (!control) return null;
  if (control.reservation.createdById !== actor.id) {
    throw new BusinessRuleError('VALIDATION_ERROR', { field: 'commandId' });
  }
  return { id: control.reservationId, status: control.status, version: control.version };
}
