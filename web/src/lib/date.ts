/** Datas sempre no horário de Brasília (RNF19). */
const FORMAT = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatDateTime = (iso: string): string => FORMAT.format(new Date(iso));

export const formatPeriod = (startAt: string, endAt: string): string =>
  `${formatDateTime(startAt)} até ${formatDateTime(endAt)}`;

// Calendário: o dia é sempre `AAAA-MM-DD` de Brasília, que não tem mais horário de verão.
const PARTS = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const TIME = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  hour: '2-digit',
  minute: '2-digit',
});
const utc = (date: string) => new Date(`${date}T00:00:00Z`);
const iso = (date: Date) => date.toISOString().slice(0, 10);

export const toDate = (instant: string | Date): string => PARTS.format(new Date(instant));
export const toTime = (instant: string): string => TIME.format(new Date(instant));
export const today = (): string => toDate(new Date());
export const toInstant = (date: string, time: string): string => `${date}T${time}:00-03:00`;

export const isDate = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(utc(value).getTime()) &&
  iso(utc(value)) === value;

export function addDays(date: string, days: number): string {
  const result = utc(date);
  result.setUTCDate(result.getUTCDate() + days);
  return iso(result);
}

/** Primeiro dia do mês, deslocado em `months`. */
export function addMonths(date: string, months: number): string {
  const result = utc(date);
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  return iso(result);
}

/** 0 = domingo. */
export const weekdayOf = (date: string): number => utc(date).getUTCDay();

const label = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...options });
  return (date: string) => format.format(utc(date));
};

export const formatDay = label({ weekday: 'short', day: '2-digit', month: '2-digit' });
export const formatLongDay = label({ day: '2-digit', month: 'long', year: 'numeric' });
/** Títulos da agenda, com o mês abreviado ("dez. de 2026"), para caber no celular. */
export const formatMonth = label({ month: 'short', year: 'numeric' });
export const formatShortDay = label({
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

/**
 * Converte o dia `AAAA-MM-DD` no `Date` que o calendário visual usa (meio-dia local). O calendário
 * trabalha com o fuso do navegador, então a conversão é local, sem UTC, para o dia não mudar.
 */
export function dayToDate(day: string): Date {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number];
  return new Date(year, month - 1, date, 12);
}

/** Inverso de `dayToDate`: `AAAA-MM-DD` a partir dos componentes locais do `Date`. */
export function dateToDay(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
