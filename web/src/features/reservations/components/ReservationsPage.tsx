import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Page, Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { sessionQuery } from '@/features/auth/queries';
import { CategoryIcon } from '@/features/resources/components/CategoryIcon';
import { useTeamOptions } from '@/features/teams/queries';
import type { Paged } from '@/lib/pagination';
import type { ReservationFilterValues } from '../filters';
import { useMine, useTeamReservations } from '../queries';
import type { Reservation, Scope } from '../types';
import { ReservationFilters } from './ReservationFilters';
import { ReservationSummary } from './ReservationSummary';

export interface ListFilters extends ReservationFilterValues {
  team: boolean;
  scope: Scope;
  teamId?: string;
  page: number;
}

interface Props {
  filters: ListFilters;
  onChange: (filters: ListFilters) => void;
}

/** UC20, UC21: minhas reservas e, para gerente e administrador, as da equipe. */
export function ReservationsPage({ filters, onChange }: Props) {
  const { data: user } = useSuspenseQuery(sessionQuery);
  const staff = user?.role !== 'collaborator';
  const showTeam = staff && filters.team;
  const { team, scope, teamId, page, ...common } = filters;
  // RF58: com mais de uma equipe, dá para filtrar por ela.
  const teams = useTeamOptions(showTeam);
  const options = showTeam ? (teams.data ?? []) : [];
  // Equipe na URL que deixou de ser do gerente é ignorada.
  const selected = options.some((item) => item.id === teamId) ? teamId : undefined;
  /** Filtro novo volta para a primeira página. */
  const change = (patch: Partial<ListFilters>) => {
    onChange({ ...filters, page: 1, ...patch });
  };
  const goTo = (next: number) => {
    onChange({ ...filters, page: next });
  };

  return (
    <Page title="Reservas">
      <Button asChild className="self-start">
        <Link to="/reservas/nova">Nova reserva</Link>
      </Button>
      <Section title="Filtros">
        {showTeam && <ErrorAlert errors={[teams.error]} />}
        <ReservationFilters
          value={common}
          withStatus
          onChange={(value) => {
            onChange({ team, scope, teamId, page: 1, ...value });
          }}
        >
          {staff && (
            <SelectField
              id="lista"
              label="Mostrar"
              value={showTeam ? 'team' : 'mine'}
              onChange={(event) => {
                change({ team: event.target.value === 'team', teamId: undefined });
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
              change({ scope: event.target.value as Scope });
            }}
            options={[
              { value: 'upcoming', label: 'Próximas e em andamento' },
              { value: 'past', label: 'Anteriores' },
            ]}
          />
          {options.length > 1 && (
            <SelectField
              id="equipe"
              label="Filtrar por equipe"
              value={selected ?? ''}
              onChange={(event) => {
                change({ teamId: event.target.value || undefined });
              }}
              options={[
                { value: '', label: 'Todas' },
                ...options.map((item) => ({ value: item.id, label: item.name })),
              ]}
            />
          )}
        </ReservationFilters>
      </Section>
      {showTeam ? (
        <TeamList params={{ ...common, scope, page, teamId: selected }} onPageChange={goTo} />
      ) : (
        <MyList params={{ ...common, scope, page }} onPageChange={goTo} />
      )}
    </Page>
  );
}

function List({
  label,
  query,
  data,
  page,
  onPageChange,
  showOwner,
}: {
  label: string;
  query: ReturnType<typeof useMine>;
  data: Paged<Reservation> | undefined;
  page: number;
  onPageChange: (page: number) => void;
  showOwner: boolean;
}) {
  return (
    <Section title={label}>
      <QueryList
        label={label}
        query={query}
        items={data?.items}
        empty="Nenhuma reserva neste período."
        pagination={{ page, data, onPageChange }}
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

function MyList({
  params,
  onPageChange,
}: {
  params: Parameters<typeof useMine>[0];
  onPageChange: (page: number) => void;
}) {
  const mine = useMine(params);
  return (
    <List
      label="Minhas reservas"
      query={mine}
      data={mine.data}
      page={params.page}
      onPageChange={onPageChange}
      showOwner={false}
    />
  );
}

function TeamList({
  params,
  onPageChange,
}: {
  params: Parameters<typeof useTeamReservations>[0];
  onPageChange: (page: number) => void;
}) {
  const reservations = useTeamReservations(params);
  return (
    <List
      label="Reservas da equipe"
      query={reservations}
      data={reservations.data}
      page={params.page}
      onPageChange={onPageChange}
      showOwner
    />
  );
}
