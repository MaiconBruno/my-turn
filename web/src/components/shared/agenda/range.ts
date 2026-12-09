import { addDays, addMonths, formatDay, formatLongDay, formatMonth, weekdayOf } from '@/lib/date';
import type { AgendaViewMode } from './types';

/** Dias mostrados em cada visão; o mês inclui as semanas das pontas. */
export function daysOf(view: AgendaViewMode, date: string): string[] {
  if (view === 'day') return [date];
  const first = view === 'week' ? date : addMonths(date, 0);
  const start = addDays(first, -weekdayOf(first));
  let end = addDays(start, 6);
  if (view === 'month') {
    const last = addDays(addMonths(date, 1), -1);
    end = addDays(last, 6 - weekdayOf(last));
  }
  const days = [start];
  for (let day = start; day < end;) {
    day = addDays(day, 1);
    days.push(day);
  }
  return days;
}

export function step(view: AgendaViewMode, date: string, direction: 1 | -1): string {
  if (view === 'month') return addMonths(date, direction);
  return addDays(date, view === 'week' ? 7 * direction : direction);
}

export function titleOf(view: AgendaViewMode, date: string): string {
  if (view === 'day') return `${formatDay(date)} · ${formatLongDay(date)}`;
  if (view === 'month') return formatMonth(date);
  const days = daysOf('week', date);
  return `${formatDay(days[0] ?? date)} a ${formatDay(days.at(-1) ?? date)}`;
}
