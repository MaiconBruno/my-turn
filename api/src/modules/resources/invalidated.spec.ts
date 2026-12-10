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
  ({
    category: 'equipment',
    quantity,
    capacity: null,
    bookingMode: 'hourly',
    occupancyMode: 'exclusive',
  }) as const;

describe('invalidatedBy', () => {
  it('RF69: mede o pico, não a soma de reservas que não se encontram', () => {
    const list = [booking(9, 12, 1), booking(9, 10, 2), booking(10, 11, 3)];

    expect(invalidatedBy(equipment(3), equipment(2), list)).toEqual([]);
    expect(invalidatedBy(equipment(3), equipment(1), list)).toEqual([list[1], list[2]]);
  });

  it('RF32, RF69: o dono ocupa um lugar na capacidade da sala', () => {
    const room = (capacity: number) =>
      ({
        category: 'room',
        quantity: null,
        capacity,
        bookingMode: 'hourly',
        occupancyMode: 'exclusive',
      }) as const;
    const alone = { ...booking(9, 10, 1), ownerId: 'dono' };
    const withGuest = {
      ...alone,
      participants: [{ userId: 'convidada' }],
    } as unknown as AffectedReservation;
    // O dono também listado como participante não conta duas vezes.
    const ownerListed = {
      ...alone,
      participants: [{ userId: 'dono' }],
    } as unknown as AffectedReservation;

    expect(invalidatedBy(room(4), room(1), [alone, ownerListed])).toEqual([]);
    expect(invalidatedBy(room(4), room(2), [withGuest])).toEqual([]);
    expect(invalidatedBy(room(4), room(1), [withGuest])).toEqual([withGuest]);
  });

  it('RF69: categorias sem limite de lotação não são afetadas', () => {
    const station = {
      category: 'workstation',
      quantity: null,
      capacity: null,
      bookingMode: 'hourly',
      occupancyMode: 'exclusive',
    } as const;

    expect(invalidatedBy(station, station, [booking(9, 10, 1)])).toEqual([]);
  });

  it('RF87, RF69: reduzir os lugares da mesa cancela quem passa do novo total, a última pedida primeiro', () => {
    const table = (capacity: number) =>
      ({
        category: 'workstation',
        quantity: null,
        capacity,
        bookingMode: 'hourly',
        occupancyMode: 'shared_seats',
      }) as const;
    const list = [booking(9, 10, 1), booking(9, 10, 2), booking(9, 10, 3)];

    expect(invalidatedBy(table(4), table(3), list)).toEqual([]);
    expect(invalidatedBy(table(4), table(2), list)).toEqual([list[2]]);
    expect(invalidatedBy(table(4), table(1), list)).toEqual([list[1], list[2]]);
  });
});
