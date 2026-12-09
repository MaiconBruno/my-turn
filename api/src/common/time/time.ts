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
