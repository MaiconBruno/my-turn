import { toInstant } from '@/lib/date';

/** Período escolhido no mapa do espaço (ADR 0018): HH:MM do dia e os instantes para a API. */
export interface Period {
  start: string;
  end: string;
  startAt: string;
  endAt: string;
}

/** Período válido do dia, ou nada enquanto faltar início, fim ou o fim vier antes. */
export function periodOf(date: string, start = '', end = ''): Period | undefined {
  if (!start || !end || end <= start) return undefined;
  return { start, end, startAt: toInstant(date, start), endAt: toInstant(date, end) };
}
