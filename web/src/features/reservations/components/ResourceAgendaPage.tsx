import { cn } from 'cn';
import { Link } from '@tanstack/react-router';
import { Boxes, Hash, Info, MapPin, Users, type LucideIcon } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Resource } from '@/features/resources/types';
import { CATEGORY_LABELS } from '@/features/resources/schemas';
import { formatLongDay, weekdayOf } from '@/lib/date';
import { useAgenda } from '../queries';
import { periodOf } from '../period';
import { MapPeriodFields, ResourceSpaceMap } from './ResourceSpaceMap';

/** O que a pessoa precisa saber do recurso antes de reservar: tipo, lugar, capacidade e descrição. */
function ResourceSummary({ resource }: { resource: Resource }) {
  const facts = [
    resource.location && { icon: MapPin, text: resource.location },
    resource.capacity && {
      icon: Users,
      text:
        resource.occupancyMode === 'shared_seats'
          ? `${String(resource.capacity)} lugares`
          : `Até ${String(resource.capacity)} pessoas`,
    },
    resource.model && { icon: Info, text: resource.model },
    resource.plate && { icon: Hash, text: `Placa ${resource.plate}` },
    resource.quantity && { icon: Boxes, text: `${String(resource.quantity)} unidades` },
  ].filter(Boolean) as { icon: LucideIcon; text: string }[];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{CATEGORY_LABELS[resource.category]}</Badge>
        {!resource.isActive && <Badge variant="outline">Inativo</Badge>}
      </div>
      {facts.length > 0 && (
        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
          {facts.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-1.5">
              <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
              {text}
            </li>
          ))}
        </ul>
      )}
      {resource.description && (
        <p className="text-sm text-muted-foreground">{resource.description}</p>
      )}
    </div>
  );
}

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

  return (
    <Page title={resource?.name ?? 'Agenda'}>
      <ErrorAlert errors={[agenda.error]} />
      <BentoGrid>
        {/*
          À esquerda (40%), o recurso e, embaixo, o calendário com o horário; à direita (60%), só o
          mapa. As duas colunas têm a mesma altura: o cartão do calendário e o do mapa esticam para
          não sobrar vão. No celular, o recurso, a data e o horário, e depois o mapa.
        */}
        <div
          className={cn(
            'grid grid-cols-1 sm:col-span-2 lg:col-span-4',
            mapped && 'lg:grid-cols-[40fr_60fr]',
            BENTO_GRID_GAP,
          )}
        >
          <div className={cn('flex flex-col', BENTO_GRID_GAP)}>
            <BentoCard title="Recurso">
              {resource && <ResourceSummary resource={resource} />}
              {/* Sala e estação se reservam no próprio mapa, com data e horário já escolhidos. */}
              {resource?.isActive && !mapped && (
                <Button asChild className="self-start">
                  <Link to="/reservas/nova" search={{ recurso: resourceId, data: date }}>
                    Reservar
                  </Link>
                </Button>
              )}
            </BentoCard>

            <BentoCard title="Escolher data" className="flex-1">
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
          </div>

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
          {!agenda.data && !agenda.error && <p className="text-muted-foreground">Carregando…</p>}
          {agenda.data && (
            <Agenda
              view={view}
              date={date}
              entries={agenda.data.entries}
              businessHours={agenda.data.businessHours}
              units={resource?.quantity}
              onChange={onChange}
              renderEntry={entry}
            />
          )}
        </BentoCard>
      </BentoGrid>
    </Page>
  );
}
