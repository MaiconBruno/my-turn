import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Page, Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { SelectField } from '@/components/shared/SelectField';
import { useTeams } from '@/features/teams/queries';
import { formatPeriod } from '@/lib/date';
import { PENDING_LABELS } from '../labels';
import { usePending } from '../queries';
import type { PendingType } from '../types';
import { Decision } from './Decision';

interface Props {
  type?: PendingType;
  teamId?: string;
  onTypeChange: (type?: PendingType) => void;
  onTeamChange: (teamId?: string) => void;
}

/** UC29, RF60–RF62, RF84: tela única de aprovações. */
export function PendingPage({ type, teamId, onTypeChange, onTeamChange }: Props) {
  // RF58: com mais de uma equipe, dá para filtrar por ela.
  const teams = useTeams();
  const options = teams.data ?? [];
  // Equipe na URL que deixou de ser do gerente é ignorada: senão a tela só mostraria o erro,
  // sem filtro para limpar.
  const stale = teamId && teams.data && !teams.data.some((team) => team.id === teamId);
  const selected = stale || teams.error ? undefined : teamId;
  const pending = usePending(type, selected);
  const shows = (kind: PendingType) => !type || type === kind;

  return (
    <Page title="Pendências">
      <Section title="Filtros">
        <SelectField
          id="filtro-tipo"
          label="Filtrar por tipo"
          value={type ?? ''}
          onChange={(event) => {
            onTypeChange((event.target.value || undefined) as PendingType | undefined);
          }}
          options={[
            { value: '', label: 'Todos' },
            ...Object.entries(PENDING_LABELS).map(([value, label]) => ({ value, label })),
          ]}
        />
        <ErrorAlert errors={[teams.error]} />
        {options.length > 1 && (
          <SelectField
            id="filtro-equipe"
            label="Filtrar por equipe"
            value={selected ?? ''}
            onChange={(event) => {
              onTeamChange(event.target.value || undefined);
            }}
            options={[
              { value: '', label: 'Todas' },
              ...options.map((team) => ({ value: team.id, label: team.name })),
            ]}
          />
        )}
      </Section>
      {shows('reservations') && (
        <Section title={PENDING_LABELS.reservations}>
          <QueryList
            label={PENDING_LABELS.reservations}
            query={pending}
            items={pending.data?.reservations}
            empty="Nada para aprovar."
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
          </QueryList>
        </Section>
      )}
      {shows('transfers') && (
        <Section title={PENDING_LABELS.transfers}>
          <QueryList
            label={PENDING_LABELS.transfers}
            query={pending}
            items={pending.data?.transfers}
            empty="Nenhuma transferência pendente."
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
          </QueryList>
        </Section>
      )}
      {shows('managerRequests') && (
        <Section title={PENDING_LABELS.managerRequests}>
          <QueryList
            label={PENDING_LABELS.managerRequests}
            query={pending}
            items={pending.data?.managerRequests}
            empty="Nenhum pedido pendente."
          >
            {(one) => (
              <>
                <span className="text-sm">
                  <strong>{one.teamName}</strong>: {one.fromManagerName}{' '}
                  {one.type === 'handover' ? 'quer passar a equipe para' : 'quer integrar'}{' '}
                  {one.toManagerName}
                </span>
                <Decision
                  type="managerRequests"
                  id={one.id}
                  label={`pedido da equipe ${one.teamName}`}
                />
              </>
            )}
          </QueryList>
        </Section>
      )}
    </Page>
  );
}
