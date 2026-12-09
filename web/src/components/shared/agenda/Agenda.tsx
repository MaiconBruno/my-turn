import type { ReactNode } from 'react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { formatDay, today, weekdayOf } from '@/lib/date';
import { entriesOn, freeUnits, hoursOn } from './occupation';
import { daysOf, step, titleOf } from './range';
import type { AgendaEntry, AgendaViewMode, Opening } from './types';

const VIEWS: Record<AgendaViewMode, string> = { day: 'Dia', week: 'Semana', month: 'Mês' };

interface Props {
  view: AgendaViewMode;
  date: string;
  entries: AgendaEntry[];
  businessHours: Opening[];
  /** Total de unidades, só em equipamento. */
  units?: number | null;
  onChange: (view: AgendaViewMode, date: string) => void;
  renderEntry: (entry: AgendaEntry) => ReactNode;
}

/**
 * Calendário próprio (ADR 0011): sete colunas na tela grande e lista por dia no celular. No mês,
 * o celular mostra todos os dias, os livres em linha compacta (RF22), sem esconder nenhum.
 * Não decide visibilidade: quem decide o que aparece em cada ocupação é a API (RF40, RNF03).
 */
export function Agenda(props: Props) {
  const { view, date, entries, onChange } = props;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          aria-label="Período anterior"
          onClick={() => {
            onChange(view, step(view, date, -1));
          }}
        >
          ‹
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            onChange(view, today());
          }}
        >
          Hoje
        </Button>
        <Button
          variant="outline"
          size="sm"
          aria-label="Próximo período"
          onClick={() => {
            onChange(view, step(view, date, 1));
          }}
        >
          ›
        </Button>
        <h2 className="text-base font-semibold">{titleOf(view, date)}</h2>
        <div role="group" aria-label="Visão" className="ml-auto flex gap-1">
          {Object.entries(VIEWS).map(([value, label]) => (
            <Button
              key={value}
              size="sm"
              variant={value === view ? 'default' : 'ghost'}
              aria-pressed={value === view}
              onClick={() => {
                onChange(value as AgendaViewMode, date);
              }}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      <ol className={cn('grid gap-3', view !== 'day' && 'sm:grid-cols-7')}>
        {daysOf(view, date).map((day) => (
          <Day key={day} {...props} day={day} entries={entriesOn(entries, day)} />
        ))}
      </ol>
    </div>
  );
}

function Day(props: Props & { day: string }) {
  const { day, entries, view, date, units } = props;
  const opening = props.businessHours.find((item) => item.weekday === weekdayOf(day));
  const isToday = day === today();
  const outside = view === 'month' && day.slice(0, 7) !== date.slice(0, 7);

  return (
    <li
      aria-label={formatDay(day)}
      aria-current={isToday ? 'date' : undefined}
      className={cn(
        'flex min-w-0 flex-col gap-2 rounded-md p-3 text-sm',
        // Sem borda: o dia se destaca pela superfície. Fechado fica apagado; hoje ganha cor.
        opening
          ? isToday
            ? 'bg-primary/15'
            : 'bg-muted/60'
          : 'bg-transparent text-muted-foreground',
        outside && 'opacity-50',
      )}
    >
      {view === 'day' ? null : (
        <Button
          variant="ghost"
          size="sm"
          className="-mx-2 h-auto min-h-9 justify-start px-2 font-medium"
          aria-label={`Ver o dia ${formatDay(day)}`}
          onClick={() => {
            props.onChange('day', day);
          }}
        >
          {formatDay(day)}
        </Button>
      )}
      <span className="text-xs text-muted-foreground">
        {opening ? `${opening.opensAt}–${opening.closesAt}` : 'Fechado'}
      </span>
      {units ? (
        <span className="text-xs">{`${String(freeUnits(entries, units))} de ${String(units)} livres`}</span>
      ) : null}
      {view === 'month' && opening && entries.length === 0 ? (
        <span className="text-xs text-muted-foreground">Livre</span>
      ) : null}
      {entries.length === 0 && view === 'day' && <p>Nenhuma reserva neste dia.</p>}
      <ul className="flex flex-col gap-1.5">
        {entries.map((entry, index) => (
          <li
            // Duas ocupações anônimas podem ter o mesmo horário.
            key={entry.reservation?.id ?? `${entry.startAt}-${String(index)}`}
            className="rounded-md bg-card p-2 text-xs break-words shadow-card"
          >
            <strong>{hoursOn(entry, day)}</strong> {props.renderEntry(entry)}
          </li>
        ))}
      </ul>
    </li>
  );
}
