import { Loading } from '@/components/shared/Loading';
import { cn } from 'cn';
import { Link, useNavigate } from '@tanstack/react-router';
import { Agenda } from '@/components/shared/agenda/Agenda';
import { daysOf } from '@/components/shared/agenda/range';
import type { AgendaEntry, AgendaViewMode } from '@/components/shared/agenda/types';
import { BentoCard } from '@/components/shared/bento/BentoCard';
import { BentoGrid } from '@/components/shared/bento/BentoGrid';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Page } from '@/components/shared/Page';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { useAgenda } from '../queries';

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

/** UC13, RF22: só a agenda do recurso; a reserva é feita em "Nova reserva" (ADR 0019). */
export function ResourceAgendaPage({ resourceId, view, date, onChange }: Props) {
  const navigate = useNavigate();
  const days = daysOf(view, date);
  const agenda = useAgenda(resourceId, days[0] ?? date, days.at(-1) ?? date);
  const resource = agenda.data?.resource;

  return (
    <Page title={resource?.name ?? 'Agenda'}>
      <ErrorAlert errors={[agenda.error]} />
      {resource && (
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() =>
            void navigate({ to: '/recursos', search: { categoria: resource.category } })
          }
        >
          ‹ Voltar aos recursos
        </Button>
      )}
      <BentoGrid>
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
                // RF87: na mesa compartilhada, as unidades são os lugares.
                units={
                  resource?.occupancyMode === 'shared_seats'
                    ? resource.capacity
                    : resource?.quantity
                }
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
