import { BusinessRuleError } from '../../../common/errors/business-rule.error';
import type { Actor } from '../../../common/access/access';
import type { PrismaService } from '../../../common/prisma/prisma.service';
import { addDays, daysBetween, fromTimeColumn, startOfDay } from '../../../common/time/time';
import { canSeeDetails } from '../visibility/visibility';

/** Uma visão de mês, com as semanas das pontas. */
const MAX_DAYS = 62;

/**
 * O que ocupa o recurso entre os dias `from` e `to`, lido da agenda (ADR 0004), já com o que o
 * perfil pode ver (RF39, RF40). Recurso inativo só existe para o admin (RF19).
 */
export async function occupiedRows(
  prisma: PrismaService,
  actor: Actor,
  resourceId: string,
  from: string,
  to: string,
) {
  const resource = await prisma.resource.findUnique({ where: { id: resourceId } });
  if (!resource || (!resource.isActive && actor.role !== 'admin')) {
    throw new BusinessRuleError('RESOURCE_NOT_FOUND');
  }
  const rows = await prisma.reservationAgendaView.findMany({
    where: {
      resourceId,
      status: { in: ['pending', 'confirmed'] },
      startAt: { lt: startOfDay(addDays(to, 1)) },
      endAt: { gt: startOfDay(from) },
    },
    orderBy: [{ startAt: 'asc' }, { reservationId: 'asc' }],
  });
  const quantities = await prisma.reservation.findMany({
    where: { id: { in: rows.map((row) => row.reservationId) } },
    select: { id: true, quantity: true },
  });
  const quantityOf = new Map(quantities.map((item) => [item.id, item.quantity]));
  const managed = await prisma.teamManager.findMany({
    where: { userId: actor.id },
    select: { teamId: true },
  });
  const viewer = { ...actor, managedTeamIds: managed.map((item) => item.teamId) };
  return {
    resource,
    rows: rows.map((row) => {
      const participantIds = row.participantIds as string[];
      return {
        ...row,
        participantIds,
        quantity: quantityOf.get(row.reservationId) ?? null,
        visible: canSeeDetails(viewer, { ...row, participantIds }),
      };
    }),
  };
}

/** UC13 e RF22: o que está ocupado no recurso, com os detalhes que cada perfil pode ver. */
export async function resourceAgenda(
  prisma: PrismaService,
  actor: Actor,
  resourceId: string,
  from: string,
  to: string,
) {
  const length = daysBetween(from, to);
  if (!(length >= 0 && length <= MAX_DAYS)) {
    throw new BusinessRuleError('VALIDATION_ERROR', { field: 'to' });
  }
  const { resource, rows } = await occupiedRows(prisma, actor, resourceId, from, to);
  const days = await prisma.businessHours.findMany({ orderBy: { weekday: 'asc' } });

  return {
    resource,
    businessHours: days.map((day) => ({
      weekday: day.weekday,
      opensAt: fromTimeColumn(day.opensAt),
      closesAt: fromTimeColumn(day.closesAt),
    })),
    entries: rows.map((row) => ({
      startAt: row.startAt,
      endAt: row.endAt,
      quantity: row.quantity,
      // RF40: sem permissão, o horário vai só como ocupado.
      reservation: row.visible
        ? {
            id: row.reservationId,
            status: row.status,
            ownerId: row.ownerId,
            ownerName: row.ownerName,
            participating: row.participantIds.includes(actor.id),
          }
        : null,
    })),
  };
}
