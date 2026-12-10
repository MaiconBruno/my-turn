import { addDays, toInstant, toTime } from '@/lib/date';
import type { AgendaEntry, Opening } from './types';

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
export function hoursOn(entry: Pick<AgendaEntry, 'startAt' | 'endAt'>, day: string): string {
  const from = startOf(day);
  const to = startOf(addDays(day, 1));
  const starts = Date.parse(entry.startAt) <= from;
  const ends = Date.parse(entry.endAt) >= to;
  if (starts && ends) return 'Dia inteiro';
  const begin = starts ? '00:00' : toTime(entry.startAt);
  const end = ends ? '24:00' : toTime(entry.endAt);
  return `${begin}–${end}`;
}

const toMinutes = (time: string): number => {
  const [hours = '0', minutes = '0'] = time.split(':');
  return Number(hours) * 60 + Number(minutes);
};
export { toMinutes };

/** Minutos do dia (0 a 1440) que a ocupação cobre; o que atravessa a meia-noite é cortado. */
export function minutesOn(entry: AgendaEntry, day: string): { from: number; to: number } {
  const from = startOf(day);
  const to = startOf(addDays(day, 1));
  return {
    from: Date.parse(entry.startAt) <= from ? 0 : toMinutes(toTime(entry.startAt)),
    to: Date.parse(entry.endAt) >= to ? 1440 : toMinutes(toTime(entry.endAt)),
  };
}

export interface Placed {
  entry: AgendaEntry;
  from: number;
  to: number;
  /** Coluna da ocupação entre as que se sobrepõem, a partir de 0. */
  lane: number;
  /** Quantas colunas o grupo de ocupações sobrepostas precisa. */
  lanes: number;
}

/**
 * Estilo Google Agenda: ocupações que se sobrepõem no tempo dividem a largura do dia em colunas,
 * lado a lado, e nenhuma estica a altura do dia.
 */
export function placeOn(entries: AgendaEntry[], day: string): Placed[] {
  const items = entries
    .map((entry) => ({ entry, ...minutesOn(entry, day) }))
    .sort((a, b) => a.from - b.from || b.to - a.to);
  const placed: Placed[] = [];
  let group: Placed[] = [];
  let ends: number[] = [];
  let groupEnd = 0;
  const close = () => {
    for (const item of group) item.lanes = ends.length;
    group = [];
    ends = [];
  };
  for (const item of items) {
    if (group.length > 0 && item.from >= groupEnd) close();
    let lane = ends.findIndex((end) => end <= item.from);
    if (lane === -1) lane = ends.length;
    ends[lane] = item.to;
    groupEnd = group.length === 0 ? item.to : Math.max(groupEnd, item.to);
    const next = { ...item, lane, lanes: 1 };
    group.push(next);
    placed.push(next);
  }
  close();
  return placed;
}

/**
 * O que resta do funcionamento do dia já está tomado? O que passou antes de `since` não conta.
 * As ocupações vêm em ordem de início.
 */
export function coversOpening(
  periods: Pick<AgendaEntry, 'startAt' | 'endAt'>[],
  day: string,
  opening: Pick<Opening, 'opensAt' | 'closesAt'>,
  since: number,
): boolean {
  let covered = Math.max(Date.parse(toInstant(day, opening.opensAt)), since);
  for (const { startAt, endAt } of periods) {
    if (Date.parse(startAt) <= covered) covered = Math.max(covered, Date.parse(endAt));
  }
  return covered >= Date.parse(toInstant(day, opening.closesAt));
}

/**
 * Mesa compartilhada (RF87): distribui as ocupações pelos lugares, sem lugar nomeado. Quem começa
 * depois de outra terminar reaproveita o lugar; as ocupações vêm em qualquer ordem.
 */
export function assignSeats<T extends Pick<AgendaEntry, 'startAt' | 'endAt'>>(periods: T[]): T[][] {
  const seats: T[][] = [];
  const ends: number[] = [];
  const sorted = [...periods].sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
  for (const period of sorted) {
    const index = ends.findIndex((end) => end <= Date.parse(period.startAt));
    if (index === -1) {
      seats.push([period]);
      ends.push(Date.parse(period.endAt));
    } else {
      seats[index]?.push(period);
      ends[index] = Date.parse(period.endAt);
    }
  }
  return seats;
}
