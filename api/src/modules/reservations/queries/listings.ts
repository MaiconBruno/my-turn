import type { Prisma } from '@prisma/client';
import type { Actor } from '../../../common/access/access';
import { BusinessRuleError } from '../../../common/errors/business-rule.error';
import { pageArgs, toPaged } from '../../../common/pagination/pagination';
import type { PrismaService } from '../../../common/prisma/prisma.service';
import { requiresApproval } from '../rules/reservation-rules';
import { reservationFilters, type ReservationFilter } from './filters';

const INCLUDE = {
  resource: true,
  owner: { select: { id: true, name: true, teamId: true } },
  statusControl: true,
  participants: {
    where: { leftAt: null },
    select: { user: { select: { id: true, name: true } } },
    orderBy: { user: { name: 'asc' } },
  },
} satisfies Prisma.ReservationInclude;

type Listed = Prisma.ReservationGetPayload<{ include: typeof INCLUDE }>;

/** Quem consulta, com as equipes que gerencia. */
async function viewerOf(prisma: PrismaService, actor: Actor) {
  const managed = await prisma.teamManager.findMany({
    where: { userId: actor.id },
    select: { teamId: true },
  });
  return { ...actor, teamIds: managed.map((item) => item.teamId) };
}

type Viewer = Awaited<ReturnType<typeof viewerOf>>;

const toItem = (reservation: Listed, viewer: Viewer) => ({
  id: reservation.id,
  resource: {
    id: reservation.resource.id,
    name: reservation.resource.name,
    category: reservation.resource.category,
    bookingMode: reservation.resource.bookingMode,
  },
  startAt: reservation.startAt,
  endAt: reservation.endAt,
  quantity: reservation.quantity,
  status: reservation.statusControl?.status,
  statusReason: reservation.statusControl?.statusReason,
  version: reservation.statusControl?.version,
  requiresApproval: requiresApproval(reservation.resource),
  owner: { id: reservation.owner.id, name: reservation.owner.name },
  // Dono, admin ou gerente da equipe do dono: a tela mostra as ações conforme isto.
  canManage:
    viewer.role === 'admin' ||
    reservation.owner.id === viewer.id ||
    viewer.teamIds.includes(reservation.owner.teamId ?? ''),
  participants: reservation.participants.map((participant) => participant.user),
  // RF38: participação aparece identificada.
  participating: reservation.participants.some((item) => item.user.id === viewer.id),
});

export type ReservationScope = 'upcoming' | 'past';

export interface ListQuery extends ReservationFilter {
  scope?: ReservationScope;
  teamId?: string;
  page?: number;
}

async function list(
  prisma: PrismaService,
  actor: Actor,
  visible: Prisma.ReservationWhereInput,
  { scope = 'upcoming', page, ...filter }: ListQuery,
) {
  const upcoming = scope === 'upcoming';
  const now = new Date();
  const where: Prisma.ReservationWhereInput = {
    AND: [visible, { endAt: upcoming ? { gt: now } : { lte: now } }, ...reservationFilters(filter)],
  };
  const total = await prisma.reservation.count({ where });
  const found = await prisma.reservation.findMany({
    where,
    include: INCLUDE,
    orderBy: [{ startAt: upcoming ? 'asc' : 'desc' }, { id: 'asc' }],
    ...pageArgs(page),
  });
  const viewer = await viewerOf(prisma, actor);
  return toPaged(
    found.map((reservation) => toItem(reservation, viewer)),
    total,
    page,
  );
}

/** UC20 e RF38: as reservas de que sou dono e as de que participo. */
export const myReservations = (prisma: PrismaService, actor: Actor, query: ListQuery) =>
  list(
    prisma,
    actor,
    { OR: [{ ownerId: actor.id }, { participants: { some: { userId: actor.id, leftAt: null } } }] },
    query,
  );

/** UC21, RF39 e RF58: o gerente vê as equipes dele; o admin, tudo. */
export const teamReservations = (prisma: PrismaService, actor: Actor, query: ListQuery) =>
  list(
    prisma,
    actor,
    {
      owner: {
        teamId: query.teamId,
        ...(actor.role === 'admin' ? {} : { team: { managers: { some: { userId: actor.id } } } }),
      },
    },
    query,
  );

/** Uma reserva, para quem está nela ou responde por ela; para os demais, não existe. */
export async function reservationDetail(prisma: PrismaService, actor: Actor, id: string) {
  const involved: Prisma.ReservationWhereInput[] = [
    { ownerId: actor.id },
    { participants: { some: { userId: actor.id, leftAt: null } } },
    { owner: { team: { managers: { some: { userId: actor.id } } } } },
  ];
  const found = await prisma.reservation.findFirst({
    where: { id, ...(actor.role === 'admin' ? {} : { OR: involved }) },
    include: INCLUDE,
  });
  if (!found) throw new BusinessRuleError('RESERVATION_NOT_FOUND');
  return toItem(found, await viewerOf(prisma, actor));
}

/**
 * RF59 e RNF21: pessoas que quem pergunta pode incluir numa reserva, só com nome e equipe.
 */
export async function searchPeople(prisma: PrismaService, actor: Actor, q = '') {
  let scope: Prisma.UserWhereInput = {};
  if (actor.role === 'manager') {
    scope = { team: { managers: { some: { userId: actor.id } } } };
  } else if (actor.role === 'collaborator') {
    const self = await prisma.user.findUniqueOrThrow({ where: { id: actor.id } });
    if (!self.teamId) return [];
    scope = { teamId: self.teamId };
  }
  const people = await prisma.user.findMany({
    where: {
      ...scope,
      id: { not: actor.id },
      anonymizedAt: null,
      isBlocked: false,
      name: { contains: q, mode: 'insensitive' },
    },
    select: { id: true, name: true, team: { select: { name: true } } },
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
    take: 20,
  });
  return people.map((person) => ({
    id: person.id,
    name: person.name,
    teamName: person.team?.name ?? null,
  }));
}
