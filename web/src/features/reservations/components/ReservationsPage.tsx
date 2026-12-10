import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Page, Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { sessionQuery } from '@/features/auth/queries';
import { CategoryIcon } from '@/features/resources/components/CategoryIcon';
import { useTeams } from '@/features/teams/queries';
import { useMine, useTeamReservations } from '../queries';
import type { Reservation, Scope } from '../types';
import { ReservationSummary } from './ReservationSummary';

/** A API devolve no máximo isto por lista. */
const PAGE_LIMIT = 100;

export interface ListFilters {
  team: boolean;
  scope: Scope;
  teamId?: string;
}

interface Props extends ListFilters {
  onChange: (filters: ListFilters) => void;
}

/** UC20, UC21: minhas reservas e, para gerente e administrador, as da equipe. */
export function ReservationsPage({ team, scope, teamId, onChange }: Props) {
  const { data: user } = useSuspenseQuery(sessionQuery);
  const staff = user?.role !== 'collaborator';
  const showTeam = staff && team;

  return (
    <Page title="Reservas">
      <Button asChild className="self-start">
        <Link to="/reservas/nova">Nova reserva</Link>
      </Button>
      <Section title="Filtros">
        <div className="grid gap-3 sm:grid-cols-3">
          {staff && (
            <SelectField
              id="lista"
              label="Mostrar"
              value={showTeam ? 'team' : 'mine'}
              onChange={(event) => {
                onChange({ team: event.target.value === 'team', scope });
              }}
              options={[
                { value: 'mine', label: 'Minhas reservas' },
                { value: 'team', label: 'Reservas da equipe' },
              ]}
            />
          )}
          <SelectField
            id="periodo"
            label="Período"
            value={scope}
            onChange={(event) => {
              onChange({ team, scope: event.target.value as Scope, teamId });
            }}
            options={[
              { value: 'upcoming', label: 'Próximas e em andamento' },
              { value: 'past', label: 'Anteriores' },
            ]}
          />
        </div>
      </Section>
      {showTeam ? (
        <TeamList
          scope={scope}
          teamId={teamId}
          onTeamChange={(value) => {
            onChange({ team, scope, teamId: value });
          }}
        />
      ) : (
        <MyList scope={scope} />
      )}
    </Page>
  );
}

function List({
  label,
  query,
  items,
  showOwner,
}: {
  label: string;
  query: ReturnType<typeof useMine>;
  items: Reservation[] | undefined;
  showOwner: boolean;
}) {
  return (
    <Section title={label}>
      {items?.length === PAGE_LIMIT && (
        <p role="status" className="text-sm text-muted-foreground">
          Mostrando só as {PAGE_LIMIT} primeiras reservas.
        </p>
      )}
      <QueryList
        label={label}
        query={query}
        items={items}
        empty="Nenhuma reserva neste período."
        grid
        subtle
      >
        {(reservation) => (
          <>
            <CategoryIcon category={reservation.resource.category} />
            <div className="min-w-0">
              <ReservationSummary reservation={reservation} showOwner={showOwner} compact />
            </div>
            <Link
              to="/reservas/$id"
              params={{ id: reservation.id }}
              aria-label={`Abrir ${reservation.resource.name}`}
              className="absolute inset-0 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </>
        )}
      </QueryList>
    </Section>
  );
}

function MyList({ scope }: { scope: Scope }) {
  const mine = useMine(scope);
  return <List label="Minhas reservas" query={mine} items={mine.data} showOwner={false} />;
}

function TeamList(props: {
  scope: Scope;
  teamId?: string;
  onTeamChange: (teamId?: string) => void;
}) {
  // RF58: com mais de uma equipe, dá para filtrar por ela.
  const teams = useTeams();
  const options = teams.data ?? [];
  // Equipe na URL que deixou de ser do gerente é ignorada.
  const selected = options.some((item) => item.id === props.teamId) ? props.teamId : undefined;
  const reservations = useTeamReservations(props.scope, selected);

  return (
    <>
      <ErrorAlert errors={[teams.error]} />
      {options.length > 1 && (
        <SelectField
          id="equipe"
          label="Filtrar por equipe"
          value={selected ?? ''}
          onChange={(event) => {
            props.onTeamChange(event.target.value || undefined);
          }}
          options={[
            { value: '', label: 'Todas' },
            ...options.map((item) => ({ value: item.id, label: item.name })),
          ]}
        />
      )}
      <List label="Reservas da equipe" query={reservations} items={reservations.data} showOwner />
    </>
  );
}
