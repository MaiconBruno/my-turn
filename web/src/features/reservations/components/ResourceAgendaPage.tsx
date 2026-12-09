import { Link } from '@tanstack/react-router';
import { Agenda } from '@/components/shared/agenda/Agenda';
import { AgendaCalendar } from '@/components/shared/agenda/AgendaCalendar';
import { daysOf } from '@/components/shared/agenda/range';
import type { AgendaEntry, AgendaViewMode } from '@/components/shared/agenda/types';
import { BentoCard } from '@/components/shared/bento/BentoCard';
import { BentoGrid } from '@/components/shared/bento/BentoGrid';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Page } from '@/components/shared/Page';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { CATEGORY_LABELS } from '@/features/resources/schemas';
import { formatLongDay } from '@/lib/date';
import { useAgenda } from '../queries';
import { SingleSpaceMap } from './SingleSpaceMap';

interface Props {
  resourceId: string;
  view: AgendaViewMode;
  date: string;
  onChange: (view: AgendaViewMode, date: string) => void;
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
export function ResourceAgendaPage({ resourceId, view, date, onChange }: Props) {
  const days = daysOf(view, date);
  const agenda = useAgenda(resourceId, days[0] ?? date, days.at(-1) ?? date);
  const resource = agenda.data?.resource;
  // FE-18: veículo e equipamento têm telas próprias (FE-21 e FE-22).
  const single =
    resource?.layout === 'single' &&
    (resource.category === 'room' || resource.category === 'workstation');

  return (
    <Page title={resource?.name ?? 'Agenda'}>
      <ErrorAlert errors={[agenda.error]} />
      <BentoGrid>
        <BentoCard title="Recurso">
          {resource && (
            <p className="text-sm text-muted-foreground">
              {[CATEGORY_LABELS[resource.category], resource.location, resource.description]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}
          {resource?.isActive && (
            <Button asChild className="self-start">
              <Link to="/reservas/nova" search={{ recurso: resourceId, data: date }}>
                Reservar
              </Link>
            </Button>
          )}
        </BentoCard>

        <BentoCard title="Escolher data">
          <AgendaCalendar
            date={date}
            onSelect={(day) => {
              onChange(view, day);
            }}
          />
        </BentoCard>

        {single && (
          <BentoCard
            title={`Mapa do espaço em ${formatLongDay(date)}`}
            span="wide"
            className="lg:col-span-4"
          >
            <SingleSpaceMap
              resource={resource}
              date={date}
              businessHours={agenda.data?.businessHours ?? []}
            />
          </BentoCard>
        )}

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
