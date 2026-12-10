import type { ReactNode } from 'react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { formatDay, today, weekdayOf } from '@/lib/date';
import { entriesOn, freeUnits, hoursOn, minutesOn, placeOn, toMinutes } from './occupation';
import { daysOf, step, titleOf } from './range';
import type { AgendaEntry, AgendaViewMode, Opening } from './types';

const VIEWS: Record<AgendaViewMode, string> = { day: 'Dia', week: 'Semana', month: 'Mês' };

interface Props {
  view: AgendaViewMode;
  date: string;
  entries: AgendaEntry[];
  businessHours: Opening[];
  /** Total de unidades (equipamento) ou de lugares (mesa compartilhada, RF87). */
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
        {/* Celular: o período ocupa a linha de cima, inteira; Hoje e a visão descem para a de baixo. */}
        <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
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
          <h2 className="min-w-0 flex-1 text-center text-sm font-semibold sm:text-base sm:min-w-48 sm:flex-none">
            {titleOf(view, date)}
          </h2>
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
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={showsToday(view, date)}
          onClick={() => {
            onChange(view, today());
          }}
        >
          Hoje
        </Button>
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
      {view === 'month' ? (
        <ol className="grid gap-3 sm:grid-cols-7">
          {daysOf(view, date).map((day) => (
            <MonthDay key={day} {...props} day={day} entries={entriesOn(entries, day)} />
          ))}
        </ol>
      ) : (
        <TimeGrid {...props} />
      )}
    </div>
  );
}

/** O botão "Hoje" fica sempre à vista e só se desliga quando o período já inclui hoje. */
function showsToday(view: AgendaViewMode, date: string) {
  return view === 'month'
    ? date.slice(0, 7) === today().slice(0, 7)
    : daysOf(view, date).includes(today());
}

const MONTH_CHIPS = 2;
/** Altura de uma hora na grade, em rem. */
const HOUR = 3;
const DEFAULT_RANGE: [number, number] = [8, 18];

function openingOf(props: Props, day: string) {
  return props.businessHours.find((item) => item.weekday === weekdayOf(day));
}

/** No mês cada dia é uma célula de altura limitada: poucos chips e "+N mais" (estilo Google Agenda). */
function MonthDay(props: Props & { day: string }) {
  const { day, entries, view, date, units } = props;
  const opening = openingOf(props, day);
  const isToday = day === today();
  const outside = day.slice(0, 7) !== date.slice(0, 7);
  const hidden = entries.length - MONTH_CHIPS;

  return (
    <li
      aria-label={formatDay(day)}
      aria-current={isToday ? 'date' : undefined}
      className={cn(
        'flex min-w-0 flex-col gap-1.5 rounded-md p-2 text-sm sm:min-h-28',
        opening
          ? isToday
            ? 'bg-card ring-2 ring-primary'
            : 'bg-muted/60'
          : 'bg-transparent text-muted-foreground',
        outside && view === 'month' && 'opacity-50',
      )}
    >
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
      <span className="text-xs text-muted-foreground">
        {opening ? `${opening.opensAt}–${opening.closesAt}` : 'Fechado'}
      </span>
      {units ? (
        <span className="text-xs">{`${String(freeUnits(entries, units))} de ${String(units)} livres`}</span>
      ) : null}
      {opening && entries.length === 0 ? (
        <span className="text-xs text-muted-foreground">Livre</span>
      ) : null}
      <ul className="flex flex-col gap-1">
        {entries.slice(0, MONTH_CHIPS).map((entry, index) => (
          // Horário em cima e quem reservou embaixo: lado a lado, a célula estreita escondia o nome.
          <li
            key={entry.reservation?.id ?? `${entry.startAt}-${String(index)}`}
            className={cn(
              'flex min-w-0 flex-col gap-0.5 rounded-md border-l-4 px-1.5 py-1 text-xs',
              tone(entry),
            )}
          >
            <span className="font-semibold">{hoursOn(entry, day)}</span>
            <span className="min-w-0 overflow-hidden">{props.renderEntry(entry)}</span>
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <Button
          variant="link"
          size="sm"
          className="h-auto justify-start p-0 text-xs"
          aria-label={`Ver as ${String(entries.length)} reservas de ${formatDay(day)}`}
          onClick={() => {
            props.onChange('day', day);
          }}
        >
          {`+${String(hidden)} mais`}
        </Button>
      )}
    </li>
  );
}

/** Horas visíveis: o funcionamento da semana e, se preciso, o que a ocupação pedir. */
function rangeOf(props: Props, days: string[]): [number, number] {
  let low = 24;
  let high = 0;
  for (const day of days) {
    const opening = openingOf(props, day);
    if (opening) {
      low = Math.min(low, Math.floor(toMinutes(opening.opensAt) / 60));
      high = Math.max(high, Math.ceil(toMinutes(opening.closesAt) / 60));
    }
    for (const entry of entriesOn(props.entries, day)) {
      const { from, to } = minutesOn(entry, day);
      if (from === 0 && to === 1440) continue;
      low = Math.min(low, Math.floor(from / 60));
      high = Math.max(high, Math.ceil(to / 60));
    }
  }
  return low >= high ? DEFAULT_RANGE : [low, high];
}

/** Semana e dia: grade de horas. Ocupações sobrepostas ficam lado a lado, a altura é fixa. */
function TimeGrid(props: Props) {
  const { view, date, units } = props;
  const days = daysOf(view, date);
  const [first, last] = rangeOf(props, days);
  const hours = Array.from({ length: last - first }, (_, index) => first + index);
  const height = `${String((last - first) * HOUR)}rem`;
  const only = view === 'day' ? entriesOn(props.entries, date) : [];

  return (
    <>
      {view === 'day' && only.length === 0 && <p className="text-sm">Nenhuma reserva neste dia.</p>}
      <div className="overflow-x-auto">
        <div className={cn('flex', view === 'week' && 'min-w-176')}>
          <div aria-hidden="true" className="w-12 shrink-0">
            <div className="h-20" />
            <div className="relative" style={{ height }}>
              {hours.map((hour) => (
                <span
                  key={hour}
                  className="absolute right-2 -translate-y-1/2 text-xs text-muted-foreground"
                  style={{ top: `${String((hour - first) * HOUR)}rem` }}
                >
                  {`${String(hour).padStart(2, '0')}:00`}
                </span>
              ))}
            </div>
          </div>
          <ol className="flex min-w-0 flex-1 gap-px">
            {days.map((day) => {
              const opening = openingOf(props, day);
              const entries = entriesOn(props.entries, day);
              const isToday = day === today();
              return (
                <li
                  key={day}
                  aria-label={formatDay(day)}
                  aria-current={isToday ? 'date' : undefined}
                  className={cn(
                    'flex min-w-0 flex-1 flex-col rounded-md',
                    isToday && 'ring-2 ring-primary',
                  )}
                >
                  <div className="flex h-20 flex-col gap-0.5 overflow-hidden px-2 py-1 text-sm">
                    {view === 'day' ? (
                      <span className="font-medium">{formatDay(day)}</span>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="-mx-2 h-auto min-h-8 justify-start px-2 font-medium"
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
                  </div>
                  <div
                    className={cn(
                      'relative overflow-hidden rounded-md',
                      opening ? 'bg-card' : 'bg-muted',
                    )}
                    style={{ height }}
                  >
                    {opening && <ClosedHours opening={opening} first={first} last={last} />}
                    {hours.slice(1).map((hour) => (
                      <div
                        key={hour}
                        aria-hidden="true"
                        className="absolute inset-x-0 border-t border-border/60"
                        style={{ top: `${String((hour - first) * HOUR)}rem` }}
                      />
                    ))}
                    <ul>
                      {placeOn(entries, day).map(({ entry, from, to, lane, lanes }, index) => {
                        const top = Math.max(from, first * 60);
                        const bottom = Math.min(to, last * 60);
                        return (
                          // Faixa translúcida com barra à esquerda: as linhas das horas aparecem
                          // por trás e mostram de onde a onde vai o horário ocupado.
                          <li
                            key={entry.reservation?.id ?? `${entry.startAt}-${String(index)}`}
                            className={cn(
                              'absolute flex flex-col gap-0.5 overflow-hidden rounded-md border-l-4 px-2 py-1 text-xs',
                              tone(entry),
                            )}
                            style={{
                              top: `${String(((top - first * 60) / 60) * HOUR)}rem`,
                              height: `${String(Math.max(((bottom - top) / 60) * HOUR, 1.5))}rem`,
                              left: `${String((lane / lanes) * 100)}%`,
                              width: `calc(${String(100 / lanes)}% - 2px)`,
                            }}
                            title={`${hoursOn(entry, day)} ${entry.reservation?.ownerName ?? ''}`.trim()}
                          >
                            <span className="font-semibold">{hoursOn(entry, day)}</span>
                            <span className="min-w-0">{props.renderEntry(entry)}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </>
  );
}

/**
 * Cor da ocupação: com detalhes (a pessoa pode ver a reserva), a cor da marca; só "ocupado" (RF40),
 * cinza. A cor só reforça: o texto diz o mesmo.
 */
function tone(entry: AgendaEntry) {
  return entry.reservation
    ? 'border-primary bg-primary/10 text-foreground'
    : 'border-muted-foreground/60 bg-muted-foreground/10 text-foreground';
}

/** Faixas fora do funcionamento, apagadas. */
function ClosedHours(props: { opening: Opening; first: number; last: number }) {
  const { opening, first, last } = props;
  const opens = Math.max(toMinutes(opening.opensAt), first * 60);
  const closes = Math.min(toMinutes(opening.closesAt), last * 60);
  const rem = (minutes: number) => `${String(((minutes - first * 60) / 60) * HOUR)}rem`;
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 bg-muted/70"
        style={{ height: rem(opens) }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 bg-muted/70"
        style={{ height: `${String(((last * 60 - closes) / 60) * HOUR)}rem` }}
      />
    </>
  );
}
