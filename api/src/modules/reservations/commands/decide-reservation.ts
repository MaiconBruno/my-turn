import { canActOnUser, type Actor } from '../../../common/access/access';
import { BusinessRuleError } from '../../../common/errors/business-rule.error';
import type { PrismaService } from '../../../common/prisma/prisma.service';
import { describeInstant } from '../../../common/time/time';
import type { AuditService } from '../../audit/audit.service';
import { notify } from '../../notifications/notify';
import { lockMembershipShared, lockPeople, lockResources } from '../locking/locks';

/** RF73: aprovação só até 1 hora antes do início. */
const APPROVAL_DEADLINE_MS = 60 * 60 * 1000;

interface Decision {
  actor: Actor;
  reservationId: string;
  approve: boolean;
  reason?: string;
}

/** UC16, RF30, RF62: aprova ou recusa uma reserva pendente. */
export async function decideReservation(
  prisma: PrismaService,
  audit: AuditService,
  { actor, reservationId, approve, reason }: Decision,
): Promise<void> {
  await prisma.transaction(async (tx) => {
    // O escopo do gerente não pode mudar no meio da decisão.
    await lockMembershipShared(tx);
    const target = await tx.reservation.findUnique({ where: { id: reservationId } });
    if (!target) throw new BusinessRuleError('RESERVATION_NOT_FOUND');
    await lockResources(tx, [target.resourceId]);
    await lockPeople(tx, [target.ownerId]);

    // Relido depois das travas: outra pessoa pode ter decidido enquanto esperávamos.
    const reservation = await tx.reservation.findUniqueOrThrow({
      where: { id: reservationId },
      include: { statusControl: true, resource: true, participants: { where: { leftAt: null } } },
    });
    // UC16: o gerente decide só as reservas de quem está nas equipes dele.
    if (actor.role !== 'admin' && !(await canActOnUser(tx, actor.id, reservation.ownerId))) {
      throw new BusinessRuleError('FORBIDDEN_SCOPE');
    }
    if (reservation.statusControl?.status !== 'pending') {
      throw new BusinessRuleError('RESERVATION_ALREADY_DECIDED');
    }
    if (approve && reservation.startAt.getTime() - Date.now() <= APPROVAL_DEADLINE_MS) {
      throw new BusinessRuleError('APPROVAL_DEADLINE_PASSED');
    }

    const status = approve ? 'confirmed' : 'refused';
    await tx.reservationStatusControl.update({
      where: { reservationId },
      data: {
        status,
        statusReason: reason ?? null,
        occupiesSlot: approve,
        version: { increment: 1 },
      },
    });
    if (approve) {
      await tx.reservation.update({
        where: { id: reservationId },
        data: { approvedById: actor.id },
      });
    }
    await tx.reservationAgendaView.updateMany({ where: { reservationId }, data: { status } });

    const what = `${reservation.resource.name} em ${describeInstant(reservation.startAt)}`;
    await notify(
      tx,
      [reservation.ownerId, ...reservation.participants.map((p) => p.userId)],
      'approval_decided',
      approve
        ? `Reserva aprovada: ${what}.`
        : `Reserva recusada: ${what}.${reason ? ` Motivo: ${reason}` : ''}`,
      { reservationId },
    );
    await audit.record(
      {
        type: 'action',
        area: 'reservations',
        actorId: actor.id,
        action: approve ? 'reservation_approved' : 'reservation_refused',
        entity: 'reservation',
        entityId: reservationId,
        details: { reason },
      },
      tx,
    );
  });
}
