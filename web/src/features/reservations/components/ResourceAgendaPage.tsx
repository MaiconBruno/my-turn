import { Link } from '@tanstack/react-router';
import { Agenda } from '@/components/shared/agenda/Agenda';
import { daysOf } from '@/components/shared/agenda/range';
import type { AgendaEntry, AgendaViewMode } from '@/components/shared/agenda/types';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Page } from '@/components/shared/Page';
import { Button } from '@/components/ui/button';
import { CATEGORY_LABELS } from '@/features/resources/schemas';
import { useAgenda } from '../queries';

interface Props {
  resourceId: string;
  view: AgendaViewMode;
  date: string;
  onChange: (view: AgendaViewMode, date: string) => void;
}

/** RF40: sem permissão para os detalhes, o horário aparece só como ocupado. */
function entry({ reservation, quantity }: AgendaEntry) {
  const units = quantity ? ` · ${String(quantity)} un.` : '';
  if (!reservation) return `Ocupado${units}`;
  return (
    <Link to="/reservas/$id" params={{ id: reservation.id }} className="underline">
      {reservation.ownerName}
      {reservation.status === 'pending' ? ' (aguardando aprovação)' : ''}
      {reservation.participating ? ' (você participa)' : ''}
      {units}
    </Link>
  );
}

/** UC13, RF22: agenda do recurso. */
export function ResourceAgendaPage({ resourceId, view, date, onChange }: Props) {
  const days = daysOf(view, date);
  const agenda = useAgenda(resourceId, days[0] ?? date, days.at(-1) ?? date);
  const resource = agenda.data?.resource;

  return (
    <Page title={resource?.name ?? 'Agenda'}>
      <ErrorAlert errors={[agenda.error]} />
      {!agenda.data && !agenda.error && <p className="text-muted-foreground">Carregando…</p>}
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
    </Page>
  );
}
