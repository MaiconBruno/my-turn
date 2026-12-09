import { z } from 'zod';
import { addDays, toDate, today, toInstant, toTime } from '@/lib/date';
import { messageFor } from '@/lib/errors';
import type { PeriodPayload, Reservation } from './types';

const base = z.object({
  startDate: z.string().min(1, 'Informe a data.'),
  endDate: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  quantity: z.string(),
});

export type BookingValues = z.infer<typeof base>;

/** Reserva por dia pede o último dia; por horário, início e fim no mesmo dia. */
export const bookingSchema = (daily: boolean, equipment: boolean) =>
  base.superRefine((values, context) => {
    const fail = (path: keyof BookingValues, message: string) => {
      context.addIssue({ code: 'custom', path: [path], message });
    };
    if (daily) {
      if (values.startDate === today()) fail('startDate', messageFor('DAILY_STARTS_TOMORROW'));
      if (!values.endDate) fail('endDate', 'Informe o último dia.');
      else if (values.endDate < values.startDate) {
        fail('endDate', 'O último dia não pode ser antes do primeiro.');
      }
    } else {
      if (!values.startTime) fail('startTime', 'Informe o início.');
      if (!values.endTime) fail('endTime', 'Informe o fim.');
      else if (values.endTime <= values.startTime) {
        fail('endTime', 'O fim precisa ser depois do início.');
      }
    }
    if (equipment && !/^[1-9]\d{0,3}$/.test(values.quantity)) {
      fail('quantity', 'Informe um número a partir de 1.');
    }
  });

export const toPeriod = (values: BookingValues, daily: boolean): PeriodPayload =>
  daily
    ? { startDate: values.startDate, endDate: values.endDate }
    : {
        startAt: toInstant(values.startDate, values.startTime),
        endAt: toInstant(values.startDate, values.endTime),
      };

export function bookingValues(date = '', reservation?: Reservation): BookingValues {
  if (!reservation) {
    return { startDate: date, endDate: date, startTime: '', endTime: '', quantity: '1' };
  }
  const daily = reservation.resource.bookingMode === 'daily';
  return {
    startDate: toDate(reservation.startAt),
    endDate: daily ? addDays(toDate(reservation.endAt), -1) : toDate(reservation.startAt),
    startTime: daily ? '' : toTime(reservation.startAt),
    endTime: daily ? '' : toTime(reservation.endAt),
    quantity: String(reservation.quantity ?? 1),
  };
}
