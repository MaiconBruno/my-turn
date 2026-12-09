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
