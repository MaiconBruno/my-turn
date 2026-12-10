import type { Resource } from '@prisma/client';
import type { AffectedReservation } from '../reservation-impact/reservation-impact';
import { capacityOf } from '../reservations/rules/reservation-rules';

type Limits = Pick<
  Resource,
  'category' | 'capacity' | 'quantity' | 'bookingMode' | 'occupancyMode'
>;

/**
 * RF69: quais reservas futuras a edição deixa inválidas. Na redução de unidades (ou de lugares da
 * mesa compartilhada, RF87), fica quem
 * reservou primeiro; sai o que passa da nova quantidade em algum instante. As em andamento ocupam
 * unidades, mas nunca entram na lista.
 */
export function invalidatedBy(
  before: Limits,
  after: Limits,
  reservations: AffectedReservation[],
  ongoing: AffectedReservation[] = [],
): AffectedReservation[] {
  if (before.bookingMode !== after.bookingMode && before.bookingMode !== null) return reservations;
  if (after.category === 'room') {
    // RF32: o dono ocupa um lugar, mesmo que não esteja na lista de participantes.
    return reservations.filter((one) => {
      const guests = one.participants.filter((p) => p.userId !== one.ownerId).length;
      return 1 + guests > Number(after.capacity);
    });
  }
  // Equipamento (unidades) e mesa compartilhada (lugares) se contam por soma (RF27, RF87).
  if (after.category !== 'equipment' && after.occupancyMode !== 'shared_seats') return [];

  const kept: AffectedReservation[] = [...ongoing];
  const canceled: AffectedReservation[] = [];
  const byRequest = [...reservations].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  for (const one of byRequest) {
    const overlapping = kept.filter((k) => k.startAt < one.endAt && one.startAt < k.endAt);
    // O pico de uso dentro do período só muda no início de alguma reserva.
    const peaks = [one.startAt, ...overlapping.map((k) => k.startAt)]
      .filter((at) => at >= one.startAt)
      .map((at) =>
        overlapping
          .filter((k) => k.startAt <= at && at < k.endAt)
          .reduce((sum, k) => sum + (k.quantity ?? 1), one.quantity ?? 1),
      );
    (Math.max(...peaks) > capacityOf(after) ? canceled : kept).push(one);
  }
  return canceled;
}
