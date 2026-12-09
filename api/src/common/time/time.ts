/** Calendário da empresa (RNF19): regra de dia e hora sempre em Brasília. */
const FORMAT = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export interface LocalMoment {
  date: string;
  time: string;
  /** 0 = domingo. */
  weekday: number;
}

export function toLocal(instant: Date): LocalMoment {
  const parts = Object.fromEntries(
    FORMAT.formatToParts(instant).map((part) => [part.type, part.value]),
  ) as Record<'year' | 'month' | 'day' | 'hour' | 'minute', string>;
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  return {
    date,
    time: `${parts.hour}:${parts.minute}`,
    weekday: new Date(`${date}T00:00:00Z`).getUTCDay(),
  };
}

/** `31/12 às 14:00`, para textos de notificação. */
export function describeInstant(instant: Date): string {
  const { date, time } = toLocal(instant);
  const [, month, day] = date.split('-');
  return `${String(day)}/${String(month)} às ${time}`;
}

/** Coluna `time` do Postgres: o Prisma usa só a parte de hora. */
export const toTimeColumn = (value: string): Date => new Date(`1970-01-01T${value}:00Z`);
export const fromTimeColumn = (value: Date): string => value.toISOString().slice(11, 16);

const DAY_MS = 24 * 60 * 60 * 1000;

/** Meia-noite de Brasília no dia `AAAA-MM-DD`. O Brasil não tem mais horário de verão. */
export const startOfDay = (date: string): Date => new Date(`${date}T00:00:00-03:00`);

export const addDays = (date: string, days: number): string =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

export const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
