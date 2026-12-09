import { addDays, toInstant, toTime } from '@/lib/date';
import type { AgendaEntry } from './types';

const startOf = (day: string) => Date.parse(toInstant(day, '00:00'));

export function entriesOn(entries: AgendaEntry[], day: string): AgendaEntry[] {
  const from = startOf(day);
  const to = startOf(addDays(day, 1));
  return entries.filter(
    (entry) => Date.parse(entry.startAt) < to && Date.parse(entry.endAt) > from,
  );
}

/** RF27: menor número de unidades livres ao longo do dia. */
export function freeUnits(entries: AgendaEntry[], total: number): number {
  const peak = Math.max(
    0,
    ...entries.map(({ startAt }) => {
      const instant = Date.parse(startAt);
      return entries
        .filter((e) => Date.parse(e.startAt) <= instant && Date.parse(e.endAt) > instant)
        .reduce((sum, e) => sum + (e.quantity ?? 1), 0);
    }),
  );
  return Math.max(0, total - peak);
}

/** Horário da ocupação dentro do dia: o que atravessa a meia-noite é cortado nele. */
export function hoursOn(entry: AgendaEntry, day: string): string {
  const from = startOf(day);
  const to = startOf(addDays(day, 1));
  const starts = Date.parse(entry.startAt) <= from;
  const ends = Date.parse(entry.endAt) >= to;
  if (starts && ends) return 'Dia inteiro';
  const begin = starts ? '00:00' : toTime(entry.startAt);
  const end = ends ? '24:00' : toTime(entry.endAt);
  return `${begin}–${end}`;
}
