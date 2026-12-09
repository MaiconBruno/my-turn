import { ptBR } from 'react-day-picker/locale';
import { Calendar } from '@/components/ui/calendar';
import { dateToDay, dayToDate } from '@/lib/date';

interface Props {
  /** Dia selecionado, `AAAA-MM-DD`. */
  date: string;
  onSelect: (day: string) => void;
}

/**
 * Seletor de data da agenda (ADR 0011): o `Calendar` do Shadcn em português. O dia sai e entra
 * como `AAAA-MM-DD` (`lib/date.ts`), então a agenda nunca troca de dia por fuso.
 */
export function AgendaCalendar({ date, onSelect }: Props) {
  const selected = dayToDate(date);
  return (
    <Calendar
      // Remonta quando o mês muda por fora (ex.: "Hoje" na agenda), para o calendário acompanhar.
      key={date.slice(0, 7)}
      mode="single"
      selected={selected}
      defaultMonth={selected}
      locale={ptBR}
      onSelect={(next) => {
        if (next) onSelect(dateToDay(next));
      }}
    />
  );
}
