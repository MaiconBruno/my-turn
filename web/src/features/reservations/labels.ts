import type { Reservation } from './types';
import { addDays, formatPeriod, formatLongDay, toDate } from '@/lib/date';

/** Reserva por dia termina na meia-noite seguinte: mostra o último dia usado. */
export function periodOf({ resource, startAt, endAt }: Reservation): string {
  if (resource.bookingMode !== 'daily') return formatPeriod(startAt, endAt);
  const first = toDate(startAt);
  const last = addDays(toDate(endAt), -1);
  return first === last
    ? formatLongDay(first)
    : `${formatLongDay(first)} até ${formatLongDay(last)}`;
}
