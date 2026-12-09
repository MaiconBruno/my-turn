import { useSuspenseQuery } from '@tanstack/react-query';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Page, Section } from '@/components/shared/Page';
import { SelectField } from '@/components/shared/SelectField';
import { sessionQuery } from '@/features/auth/queries';
import { useResources } from '@/features/resources/queries';
import { CATEGORY_LABELS } from '@/features/resources/schemas';
import { NewReservationForm } from './NewReservationForm';
import { BlockedNotice } from '@/components/shared/BlockedNotice';

interface Props {
  resourceId?: string;
  date?: string;
  onResourceChange: (resourceId?: string) => void;
}

export function NewReservationPage({ resourceId, date, onResourceChange }: Props) {
  const { data: user } = useSuspenseQuery(sessionQuery);
  const resources = useResources();
  // O administrador também enxerga os inativos, que não aceitam reserva.
  const active = resources.data?.filter((resource) => resource.isActive) ?? [];
  const chosen = active.find((resource) => resource.id === resourceId);

  if (user?.isBlocked) {
    return (
      <Page title="Nova reserva">
        <BlockedNotice />
      </Page>
    );
  }

  return (
    <Page title="Nova reserva">
      <Section title="Escolher recurso">
        <ErrorAlert errors={[resources.error]} />
        {!resources.data && !resources.error && (
          <p className="text-muted-foreground">Carregando…</p>
        )}
        {resources.data && active.length === 0 && <p>Nenhum recurso disponível para reserva.</p>}
        {active.length > 0 && (
          <SelectField
            id="resource"
            label="Recurso"
            value={chosen?.id ?? ''}
            onChange={(event) => {
              onResourceChange(event.target.value || undefined);
            }}
            options={[
              { value: '', label: 'Escolha um recurso' },
              ...active.map((resource) => ({
                value: resource.id,
                label: `${resource.name} (${CATEGORY_LABELS[resource.category]})`,
              })),
            ]}
          />
        )}
      </Section>
      {chosen && (
        <Section title="Dados da reserva">
          <NewReservationForm
            key={chosen.id}
            resource={chosen}
            date={date}
            onBehalf={user?.role !== 'collaborator'}
          />
        </Section>
      )}
    </Page>
  );
}
