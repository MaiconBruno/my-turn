import { toLocal } from '../../common/time/time';
import type { BookingMode } from '@prisma/client';
import type { OpeningDto } from './dto/settings.dto';

export interface Occupation {
  startAt: Date;
  endAt: Date;
  resource: { bookingMode: BookingMode | null };
}

/**
 * RF71 e RF72: reserva por horário precisa caber no expediente de um dia; reserva por dia
 * (veículo e equipamento diário) só precisa começar e terminar em dia de funcionamento.
 */
export function isOutsideHours(reservation: Occupation, days: OpeningDto[]): boolean {
  const byWeekday = new Map(days.map((day) => [day.weekday, day]));
  const start = toLocal(reservation.startAt);
  const daily = reservation.resource.bookingMode === 'daily';
  // O fim de um dia inteiro é a meia-noite seguinte: 1 ms antes ainda é o último dia usado.
  const end = toLocal(daily ? new Date(reservation.endAt.getTime() - 1) : reservation.endAt);
  const opening = byWeekday.get(start.weekday);
  if (daily) return !opening || !byWeekday.has(end.weekday);
  return (
    !opening ||
    start.date !== end.date ||
    start.time < opening.opensAt ||
    end.time > opening.closesAt
  );
}
