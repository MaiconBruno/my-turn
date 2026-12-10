import { Loading } from '@/components/shared/Loading';
import { cn } from 'cn';
import { Link, useNavigate } from '@tanstack/react-router';
import { Agenda } from '@/components/shared/agenda/Agenda';
import { AgendaCalendar } from '@/components/shared/agenda/AgendaCalendar';
import { daysOf } from '@/components/shared/agenda/range';
import type { AgendaEntry, AgendaViewMode } from '@/components/shared/agenda/types';
import { BentoCard } from '@/components/shared/bento/BentoCard';
import { BentoGrid } from '@/components/shared/bento/BentoGrid';
import { BENTO_GRID_GAP } from '@/components/shared/bento/BentoCard';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Page } from '@/components/shared/Page';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Steps } from '@/components/shared/Steps';
import { Button } from '@/components/ui/button';
import { ResourceSummary } from '@/features/resources/components/ResourceSummary';
import { formatLongDay, weekdayOf } from '@/lib/date';
import { useAgenda } from '../queries';
import { periodOf } from '../period';
import { MapPeriodFields, ResourceSpaceMap } from './ResourceSpaceMap';

interface Props {
  resourceId: string;
  view: AgendaViewMode;
  date: string;
  /** Início e fim escolhidos para o mapa do espaço (HH:MM). */
  start?: string;
  end?: string;
  onChange: (view: AgendaViewMode, date: string) => void;
  onPeriodChange: (start?: string, end?: string) => void;
}

/**
 * RF40: sem permissão para os detalhes, o horário aparece só como ocupado. O estado da reserva
 * vai num selo ao lado do nome, fora do link, para o nome do link ficar só com o nome.
 */
function entry({ reservation, quantity }: AgendaEntry) {
  const units = quantity ? ` · ${String(quantity)} un.` : '';
  if (!reservation) return `Ocupado${units}`;
  return (
    <span className="flex flex-wrap items-center gap-2">
      <Link to="/reservas/$id" params={{ id: reservation.id }} className="underline">
        {reservation.ownerName}
        {reservation.participating ? ' (você participa)' : ''}
        {units}
      </Link>
      <StatusBadge status={reservation.status} />
    </span>
  );
}

/** UC13, RF22: agenda do recurso, em cartões bento: recurso, escolha de data e agenda. */
export function ResourceAgendaPage({
  resourceId,
  view,
  date,
  start,
  end,
  onChange,
  onPeriodChange,
}: Props) {
  const navigate = useNavigate();
  const days = daysOf(view, date);
  const agenda = useAgenda(resourceId, days[0] ?? date, days.at(-1) ?? date);
  const resource = agenda.data?.resource;
  // ADR 0016: sala e estação têm mapa; veículo e equipamento têm telas próprias (FE-21 e FE-22).
  const mapped = resource?.category === 'room' || resource?.category === 'workstation';
  const opening = agenda.data?.businessHours.find((day) => day.weekday === weekdayOf(date));
  const period = periodOf(date, start, end);
  // ADR 0018: o título do mapa é só o que foi escolhido, data e horário.
  const mapTitle = period
    ? `${formatLongDay(date)} · ${period.start} às ${period.end}`
    : formatLongDay(date);

  const calendar = (
    <BentoCard
      title="Escolher data"
      className="flex-1"
      // Sala e estação se reservam no próprio mapa; veículo e equipamento, por aqui.
      action={
        resource?.isActive && !mapped ? (
          <Button asChild>
            <Link to="/reservas/nova" search={{ recurso: resourceId, data: date }}>
              Reservar
            </Link>
          </Button>
        ) : undefined
      }
    >
      <AgendaCalendar
        date={date}
        className="w-full! p-0 [--cell-size:--spacing(10)] [&_td]:aspect-auto [&_td_button]:aspect-auto [&_td_button]:h-(--cell-size)"
        onSelect={(day) => {
          onChange(view, day);
        }}
      />
      {mapped && agenda.data && (
        <MapPeriodFields
          opening={opening}
          start={start}
          end={end}
          onPeriodChange={onPeriodChange}
        />
      )}
    </BentoCard>
  );

  return (
    <Page title={resource?.name ?? 'Agenda'}>
      <ErrorAlert errors={[agenda.error]} />
      {/* FE-23: categoria e recurso já escolhidos; falta o horário e, no mapa, confirmar. */}
      {resource?.isActive && (
        <Steps
          current={mapped && period ? 4 : 3}
          back={
            mapped && period
              ? {
                  label: 'Voltar à data e horário',
                  onClick: () => {
                    onPeriodChange(undefined, undefined);
                  },
                }
              : {
                  label: 'Voltar aos recursos',
                  onClick: () =>
                    void navigate({ to: '/recursos', search: { categoria: resource.category } }),
                }
          }
        />
      )}
      <BentoGrid>
        {/*
          Duas colunas da mesma altura. Sala e estação: à esquerda (40%) o recurso e o calendário
          com o horário; à direita (60%) o mapa. Veículo e equipamento: o recurso à esquerda e o
          calendário à direita, com o botão de reservar abaixo dele. No celular, o recurso primeiro.
        */}
        <div
          className={cn(
            'grid grid-cols-1 sm:col-span-2 lg:col-span-4 lg:grid-cols-[40fr_60fr]',
            BENTO_GRID_GAP,
          )}
        >
          <div className={cn('flex flex-col', BENTO_GRID_GAP)}>
            <BentoCard title="Recurso" className={cn(!mapped && 'flex-1')}>
              {!agenda.data && !agenda.error && <Loading />}
              {resource && <ResourceSummary resource={resource} />}
            </BentoCard>
            {mapped && calendar}
          </div>

          {!mapped && calendar}

          {mapped && (
            <BentoCard title={mapTitle} centerTitle>
              <div className="flex flex-1 flex-col justify-center">
                <ResourceSpaceMap
                  resource={resource}
                  date={date}
                  opening={opening}
                  start={start}
                  end={end}
                />
              </div>
            </BentoCard>
          )}
        </div>

        <BentoCard title="Agenda" span="wide" className="lg:col-span-4">
          {!agenda.data && !agenda.error && <Loading className="min-h-96" />}
          {agenda.data && (
            // Enquanto o outro período chega, o anterior fica esmaecido no lugar.
            <div
              aria-busy={agenda.isPlaceholderData}
              className={cn('transition-opacity', agenda.isPlaceholderData && 'opacity-50')}
            >
              <Agenda
                view={view}
                date={date}
                entries={agenda.data.entries}
                businessHours={agenda.data.businessHours}
                units={resource?.quantity}
                onChange={onChange}
                renderEntry={entry}
              />
            </div>
          )}
        </BentoCard>
      </BentoGrid>
    </Page>
  );
}
