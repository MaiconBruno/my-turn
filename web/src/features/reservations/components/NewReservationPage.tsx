import { Loading } from '@/components/shared/Loading';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Page, Section } from '@/components/shared/Page';
import { sessionQuery } from '@/features/auth/queries';
import { CategoryCards } from '@/features/resources/components/CategoryCards';
import { CategoryHeader } from '@/features/resources/components/CategoryHeader';
import { useResourceOptions } from '@/features/resources/queries';
import type { Category } from '@/features/resources/types';
import { ResourcePicker } from '@/features/resources/components/ResourcePicker';
import { today } from '@/lib/date';
import { MapBooking } from './MapBooking';
import { PeriodBooking, type PeriodChoice } from './PeriodBooking';
import { Steps } from '@/components/shared/Steps';
import { BlockedNotice } from '@/components/shared/BlockedNotice';

interface Props {
  resourceId?: string;
  category?: Category;
  date?: string;
  start?: string;
  end?: string;
  until?: string;
  quantity?: number;
  onChoiceChange: (choice: PeriodChoice) => void;
  onDateChange: (date: string) => void;
  onPeriodChange: (start?: string, end?: string) => void;
  onChoose: (choice: { categoria?: Category; recurso?: string }) => void;
}

/** UC14 em passos (FE-23): categoria, recurso, data e horário, confirmação. */
export function NewReservationPage({
  resourceId,
  category,
  date,
  start,
  end,
  until,
  quantity,
  onChoiceChange,
  onDateChange,
  onPeriodChange,
  onChoose,
}: Props) {
  const { data: user } = useSuspenseQuery(sessionQuery);
  const resources = useResourceOptions();
  // O administrador também enxerga os inativos, que não aceitam reserva.
  const active = resources.data?.filter((resource) => resource.isActive) ?? [];
  const chosen = active.find((resource) => resource.id === resourceId);
  const inCategory = active.filter((resource) => resource.category === category);

  if (user?.isBlocked) {
    return (
      <Page title="Nova reserva">
        <BlockedNotice />
      </Page>
    );
  }

  // ADR 0019: sala e estação se reservam no mapa, sem sair de "Nova reserva".
  if (chosen && (chosen.category === 'room' || chosen.category === 'workstation')) {
    return (
      <Page title="Nova reserva">
        <MapBooking
          key={chosen.id}
          resource={chosen}
          date={date ?? today()}
          start={start}
          end={end}
          onDateChange={onDateChange}
          onPeriodChange={onPeriodChange}
          onChangeResource={() => {
            onChoose({ categoria: chosen.category });
          }}
        />
      </Page>
    );
  }

  if (chosen) {
    return (
      <Page title="Nova reserva">
        <PeriodBooking
          key={chosen.id}
          resource={chosen}
          date={date}
          until={until}
          start={start}
          end={end}
          quantity={quantity}
          onChange={onChoiceChange}
          onBehalf={user?.role !== 'collaborator'}
          onChangeResource={() => {
            onChoose({ categoria: chosen.category });
          }}
        />
      </Page>
    );
  }

  return (
    <Page title="Nova reserva">
      <Steps
        current={category ? 2 : 1}
        back={
          category
            ? {
                label: 'Voltar às categorias',
                onClick: () => {
                  onChoose({});
                },
              }
            : undefined
        }
      />
      <Section title={category ? 'Escolher recurso' : 'Escolher categoria'}>
        <ErrorAlert errors={[resources.error]} />
        {!resources.data && !resources.error && <Loading />}
        {resources.data && active.length === 0 && <p>Nenhum recurso disponível para reserva.</p>}
        {!category && active.length > 0 && (
          <CategoryCards
            resources={active}
            onSelect={(categoria) => {
              onChoose({ categoria });
            }}
          />
        )}
        {category && (
          <>
            <CategoryHeader category={category} />
            {active.length > 0 && inCategory.length === 0 && (
              <p className="text-muted-foreground">Nenhum recurso nesta categoria.</p>
            )}
            <ResourcePicker
              resources={inCategory}
              onChange={(recurso) => {
                onChoose({ categoria: category, recurso });
              }}
            />
          </>
        )}
      </Section>
    </Page>
  );
}
