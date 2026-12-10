import { useState } from 'react';
import { ptBR } from 'react-day-picker/locale';
import { Calendar } from '@/components/ui/calendar';
import { dateToDay, dayToDate } from '@/lib/date';

interface Props {
  /** Dia selecionado, `AAAA-MM-DD`; vazio mostra o mês de hoje sem dia marcado. */
  date: string;
  onSelect: (day: string) => void;
  /** Classes extras do calendário, por exemplo células maiores (`[--cell-size:...]`). */
  className?: string;
}

/**
 * Seletor de data da agenda (ADR 0011): o `Calendar` do Shadcn em português. O dia sai e entra
 * como `AAAA-MM-DD` (`lib/date.ts`), então a agenda nunca troca de dia por fuso.
 */
export function AgendaCalendar({ date, onSelect, className }: Props) {
  const selected = date ? dayToDate(date) : undefined;
  // Mês controlado: acompanha a data de fora (ex.: "Hoje") sem remontar, e o foco do teclado fica.
  const [month, setMonth] = useState(selected ?? new Date());
  const [seen, setSeen] = useState(date.slice(0, 7));
  if (seen !== date.slice(0, 7)) {
    setSeen(date.slice(0, 7));
    if (selected) setMonth(selected);
  }
  return (
    <Calendar
      mode="single"
      required
      selected={selected}
      month={month}
      onMonthChange={setMonth}
      locale={ptBR}
      className={className}
      onSelect={(next) => {
        onSelect(dateToDay(next));
      }}
    />
  );
}
