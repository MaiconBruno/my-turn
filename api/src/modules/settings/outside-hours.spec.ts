import type { AffectedReservation } from '../reservation-impact/reservation-impact';
import { isOutsideHours } from './outside-hours';

// 2027-01-04 é uma segunda-feira.
const at = (day: number, time: string) => new Date(`2027-01-0${day}T${time}:00-03:00`);
const reservation = (startAt: Date, endAt: Date, bookingMode: 'hourly' | 'daily' = 'hourly') =>
  ({ startAt, endAt, resource: { bookingMode } }) as AffectedReservation;
const week = [1, 2, 3, 4, 5].map((weekday) => ({ weekday, opensAt: '08:00', closesAt: '18:00' }));

describe('isOutsideHours', () => {
  it.each([
    ['dentro do expediente', reservation(at(4, '08:00'), at(4, '18:00')), false],
    ['antes de abrir', reservation(at(4, '07:00'), at(4, '09:00')), true],
    ['depois de fechar', reservation(at(4, '17:00'), at(4, '19:00')), true],
    ['dia fechado', reservation(at(3, '09:00'), at(3, '10:00')), true],
    ['virando o dia', reservation(at(4, '09:00'), at(5, '09:00')), true],
  ])('RF71: reserva por horário %s', (_case, one, outside) => {
    expect(isOutsideHours(one, week)).toBe(outside);
  });

  it.each([
    ['atravessa o fim de semana', reservation(at(1, '00:00'), at(5, '00:00'), 'daily'), false],
    ['termina no sábado', reservation(at(1, '00:00'), at(3, '00:00'), 'daily'), true],
    ['começa no domingo', reservation(at(3, '00:00'), at(5, '00:00'), 'daily'), true],
  ])('RF72: reserva por dia que %s', (_case, one, outside) => {
    expect(isOutsideHours(one, week)).toBe(outside);
  });
});
