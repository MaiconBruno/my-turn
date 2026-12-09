import { useState } from 'react';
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
  // Mês controlado: acompanha a data de fora (ex.: "Hoje") sem remontar, e o foco do teclado fica.
  const [month, setMonth] = useState(selected);
  const [seen, setSeen] = useState(date.slice(0, 7));
  if (seen !== date.slice(0, 7)) {
    setSeen(date.slice(0, 7));
    setMonth(selected);
  }
  return (
    <Calendar
      mode="single"
      selected={selected}
      month={month}
      onMonthChange={setMonth}
      locale={ptBR}
      onSelect={(next) => {
        if (next) onSelect(dateToDay(next));
      }}
    />
  );
}
