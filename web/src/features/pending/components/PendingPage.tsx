import type { ReactNode } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Page, Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { SelectField } from '@/components/shared/SelectField';
import { ReservationFilters } from '@/features/reservations/components/ReservationFilters';
import type { ReservationFilterValues } from '@/features/reservations/filters';
import { useTeamOptions } from '@/features/teams/queries';
import { formatPeriod } from '@/lib/date';
import type { Paged } from '@/lib/pagination';
import { PENDING_LABELS } from '../labels';
import { usePendingManagerRequests, usePendingReservations, usePendingTransfers } from '../queries';
import type { PendingType } from '../types';
import { Decision } from './Decision';

export interface PendingFilters extends Omit<ReservationFilterValues, 'status'> {
  type?: PendingType;
  teamId?: string;
  /** Uma página por seção. */
  pages: Record<PendingType, number>;
}

interface Props {
  filters: PendingFilters;
  onChange: (filters: PendingFilters) => void;
}

const FIRST: Record<PendingType, number> = { reservations: 1, transfers: 1, managerRequests: 1 };

/** UC29, RF60–RF62, RF84: tela única de aprovações. */
export function PendingPage({ filters, onChange }: Props) {
  const { type, teamId, pages, ...common } = filters;
  // RF58: com mais de uma equipe, dá para filtrar por ela.
  const teams = useTeamOptions();
  const options = teams.data ?? [];
  // Equipe na URL que deixou de ser do gerente é ignorada: senão a tela só mostraria o erro,
  // sem filtro para limpar.
  const stale = teamId && teams.data && !teams.data.some((team) => team.id === teamId);
  const selected = stale || teams.error ? undefined : teamId;
  const shows = (kind: PendingType) => !type || type === kind;
  /** Filtro novo volta para a primeira página. */
  const change = (patch: Partial<PendingFilters>) => {
    onChange({ ...filters, pages: FIRST, ...patch });
  };
  const goTo = (kind: PendingType) => (page: number) => {
    onChange({ ...filters, pages: { ...pages, [kind]: page } });
  };

  const typeAndTeam = (
    <>
      <SelectField
        id="filtro-tipo"
        label="Filtrar por tipo"
        value={type ?? ''}
        onChange={(event) => {
          change({ type: (event.target.value || undefined) as PendingType | undefined });
        }}
        options={[
          { value: '', label: 'Todos' },
          ...Object.entries(PENDING_LABELS).map(([value, label]) => ({ value, label })),
        ]}
      />
      {options.length > 1 && (
        <SelectField
          id="filtro-equipe"
          label="Filtrar por equipe"
          value={selected ?? ''}
          onChange={(event) => {
            change({ teamId: event.target.value || undefined });
          }}
          options={[
            { value: '', label: 'Todas' },
            ...options.map((team) => ({ value: team.id, label: team.name })),
          ]}
        />
      )}
    </>
  );

  return (
    <Page title="Pendências">
      <Section title="Filtros">
        <ErrorAlert errors={[teams.error]} />
        {shows('reservations') ? (
          <ReservationFilters
            value={common}
            onChange={(value) => {
              onChange({ type, teamId, pages: FIRST, ...value });
            }}
          >
            {typeAndTeam}
          </ReservationFilters>
        ) : (
          <div className="grid gap-x-3 gap-y-7.5 sm:grid-cols-2">{typeAndTeam}</div>
        )}
      </Section>
      {shows('reservations') && (
        <Reservations
          params={{ ...common, teamId: selected, page: pages.reservations }}
          onPageChange={goTo('reservations')}
        />
      )}
      {shows('transfers') && (
        <Transfers teamId={selected} page={pages.transfers} onPageChange={goTo('transfers')} />
      )}
      {shows('managerRequests') && (
        <ManagerRequests
          teamId={selected}
          page={pages.managerRequests}
          onPageChange={goTo('managerRequests')}
        />
      )}
    </Page>
  );
}

interface SectionProps {
  teamId?: string;
  page: number;
  onPageChange: (page: number) => void;
}

function Queue<Item extends { id: string }>({
  kind,
  query,
  empty,
  page,
  onPageChange,
  children,
}: Omit<SectionProps, 'teamId'> & {
  kind: PendingType;
  query: Parameters<typeof QueryList>[0]['query'] & { data?: Paged<Item> };
  empty: string;
  children: (item: Item) => ReactNode;
}) {
  return (
    <Section title={PENDING_LABELS[kind]}>
      <QueryList
        label={PENDING_LABELS[kind]}
        query={query}
        items={query.data?.items}
        empty={empty}
        pagination={{ page, data: query.data, onPageChange }}
      >
        {children}
      </QueryList>
    </Section>
  );
}

function Reservations({
  params,
  onPageChange,
}: {
  params: Parameters<typeof usePendingReservations>[0];
  onPageChange: (page: number) => void;
}) {
  const query = usePendingReservations(params);
  return (
    <Queue
      kind="reservations"
      query={query}
      empty="Nada para aprovar."
      page={params.page}
      onPageChange={onPageChange}
    >
      {(one) => (
        <>
          <span className="text-sm">
            <strong>{one.resourceName}</strong> — {one.ownerName},{' '}
            {formatPeriod(one.startAt, one.endAt)} · {one.teamName ?? 'sem gerente'}
          </span>
          <Decision
            type="reservations"
            id={one.id}
            label={`${one.resourceName} de ${one.ownerName}`}
          />
        </>
      )}
    </Queue>
  );
}

function Transfers({ teamId, page, onPageChange }: SectionProps) {
  const query = usePendingTransfers(teamId, page);
  return (
    <Queue
      kind="transfers"
      query={query}
      empty="Nenhuma transferência pendente."
      page={page}
      onPageChange={onPageChange}
    >
      {(one) => (
        <>
          <span className="text-sm">
            <strong>{one.userName}</strong>: {one.fromTeamName} → {one.toTeamName} (pedido de{' '}
            {one.requestedByName})
          </span>
          <Decision type="transfers" id={one.id} label={`transferência de ${one.userName}`} />
        </>
      )}
    </Queue>
  );
}

function ManagerRequests({ teamId, page, onPageChange }: SectionProps) {
  const query = usePendingManagerRequests(teamId, page);
  return (
    <Queue
      kind="managerRequests"
      query={query}
      empty="Nenhum pedido pendente."
      page={page}
      onPageChange={onPageChange}
    >
      {(one) => (
        <>
          <span className="text-sm">
            <strong>{one.teamName}</strong>: {one.fromManagerName}{' '}
            {one.type === 'handover' ? 'quer passar a equipe para' : 'quer integrar'}{' '}
            {one.toManagerName}
          </span>
          <Decision type="managerRequests" id={one.id} label={`pedido da equipe ${one.teamName}`} />
        </>
      )}
    </Queue>
  );
}
