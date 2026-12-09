import type { Actor } from '../../../common/access/access';
import type { PrismaService } from '../../../common/prisma/prisma.service';
import { occupiedRows } from './agenda';

/**
 * RF86 (ADR 0016): os lugares do recurso num dia, para o mapa. Cada ocupação diz quantos lugares
 * toma no período: unidades do equipamento, dono mais participantes na sala de reunião (RF32) e um
 * nos demais. Quem reservou só aparece para quem pode ver (RF40, RNF21).
 */
export async function resourceOccupancy(
  prisma: PrismaService,
  actor: Actor,
  resourceId: string,
  date: string,
) {
  const { resource, rows } = await occupiedRows(prisma, actor, resourceId, date, date);
  const equipment = resource.category === 'equipment';
  const counted = equipment ? resource.quantity : resource.capacity;
  // Individual é um lugar só, mesmo no veículo, em que a capacidade é informativa.
  const total = equipment || resource.layout !== 'single' ? (counted ?? 0) : 1;

  return {
    resourceId,
    date,
    layout: resource.layout,
    occupancyMode: resource.occupancyMode,
    total,
    entries: rows.map((row) => ({
      startAt: row.startAt,
      endAt: row.endAt,
      seats:
        resource.layout === 'meeting'
          ? 1 + row.participantIds.filter((id) => id !== row.ownerId).length
          : (row.quantity ?? 1),
      mine: row.ownerId === actor.id || row.participantIds.includes(actor.id),
      ownerName: row.visible ? row.ownerName : null,
    })),
  };
}
