import { useState } from 'react';
import { ptBR } from 'react-day-picker/locale';
import { Calendar } from '@/components/ui/calendar';
import { dateToDay, dayToDate } from '@/lib/date';

interface Props {
  /** Primeiro e último dia, `AAAA-MM-DD`; vazios enquanto não escolhidos. */
  from?: string;
  to?: string;
  onSelect: (from: string, to?: string) => void;
  className?: string;
}

/**
 * Intervalo de dias no mesmo calendário (ADR 0020): o primeiro clique marca o primeiro dia e um
 * dia posterior marca o último. Com o intervalo fechado, ou clicando antes, começa de novo.
 */
export function AgendaRangeCalendar({ from, to, onSelect, className }: Props) {
  const first = from ? dayToDate(from) : undefined;
  // Mês controlado: acompanha o primeiro dia quando ele muda por fora (ex.: voltar do navegador).
  const [month, setMonth] = useState(first ?? new Date());
  const [seen, setSeen] = useState(from?.slice(0, 7));
  if (seen !== from?.slice(0, 7)) {
    setSeen(from?.slice(0, 7));
    if (first) setMonth(first);
  }
  return (
    <Calendar
      mode="range"
      selected={{ from: first, to: to ? dayToDate(to) : undefined }}
      month={month}
      onMonthChange={setMonth}
      locale={ptBR}
      className={className}
      // O intervalo é montado aqui: do calendário só interessa o dia clicado.
      onSelect={(_range, clicked) => {
        const day = dateToDay(clicked);
        if (from && !to && day >= from) onSelect(from, day);
        else onSelect(day);
      }}
    />
  );
}
