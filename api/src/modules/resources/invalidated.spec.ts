import type { AffectedReservation } from '../reservation-impact/reservation-impact';
import { invalidatedBy } from './invalidated';

const at = (hour: number) => new Date(Date.UTC(2027, 0, 4, hour));
const booking = (from: number, to: number, createdAt: number, quantity: number | null = null) =>
  ({
    startAt: at(from),
    endAt: at(to),
    createdAt: at(createdAt),
    quantity,
    participants: [],
  }) as unknown as AffectedReservation;
const equipment = (quantity: number) =>
  ({ category: 'equipment', quantity, capacity: null, bookingMode: 'hourly' }) as const;

describe('invalidatedBy', () => {
  it('RF69: mede o pico, não a soma de reservas que não se encontram', () => {
    const list = [booking(9, 12, 1), booking(9, 10, 2), booking(10, 11, 3)];

    expect(invalidatedBy(equipment(3), equipment(2), list)).toEqual([]);
    expect(invalidatedBy(equipment(3), equipment(1), list)).toEqual([list[1], list[2]]);
  });

  it('RF69: categorias sem limite de lotação não são afetadas', () => {
    const station = {
      category: 'workstation',
      quantity: null,
      capacity: null,
      bookingMode: 'hourly',
    } as const;

    expect(invalidatedBy(station, station, [booking(9, 10, 1)])).toEqual([]);
  });
});
