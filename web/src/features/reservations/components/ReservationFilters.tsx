import type { ReactNode } from 'react';
import { AgendaRangeCalendar } from '@/components/shared/agenda/AgendaRangeCalendar';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { useResourceOptions } from '@/features/resources/queries';
import { CATEGORY_LABELS, toCategory } from '@/features/resources/schemas';
import { formatLongDay } from '@/lib/date';
import { STATUS_OPTIONS, type ReservationFilterValues } from '../filters';
import type { Status } from '../types';

function datesText({ from, to }: ReservationFilterValues): string {
  if (from && to) return `De ${formatLongDay(from)} até ${formatLongDay(to)}.`;
  if (from) return `A partir de ${formatLongDay(from)}.`;
  if (to) return `Até ${formatLongDay(to)}.`;
  return 'Qualquer data.';
}

interface Props {
  value: ReservationFilterValues;
  onChange: (value: ReservationFilterValues) => void;
  /** A fila de aprovação só tem pendentes: não filtra por situação. */
  withStatus?: boolean;
  /** Campos próprios da tela, antes dos comuns. */
  children?: ReactNode;
}

/** RF90: filtros comuns às listas de reservas. */
export function ReservationFilters({ value, onChange, withStatus = false, children }: Props) {
  const resources = useResourceOptions();
  const options = (resources.data ?? []).filter(
    (resource) => !value.category || resource.category === value.category,
  );
  const filtered = Object.values(value).some(Boolean);

  return (
    <>
      <ErrorAlert errors={[resources.error]} />
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr] lg:items-start">
        <div className="flex min-w-0 flex-col gap-7.5">
          {children}
          {withStatus && (
            <SelectField
              id="filtro-situacao"
              label="Situação"
              value={value.status ?? ''}
              onChange={(event) => {
                onChange({ ...value, status: (event.target.value || undefined) as Status });
              }}
              options={[{ value: '', label: 'Todas' }, ...STATUS_OPTIONS]}
            />
          )}
          <SelectField
            id="filtro-categoria"
            label="Categoria"
            value={value.category ?? ''}
            onChange={(event) => {
              // O recurso escolhido pode não ser da categoria nova.
              onChange({
                ...value,
                category: toCategory(event.target.value),
                resourceId: undefined,
              });
            }}
            options={[
              { value: '', label: 'Todas' },
              ...Object.entries(CATEGORY_LABELS).map(([key, label]) => ({ value: key, label })),
            ]}
          />
          <SelectField
            id="filtro-recurso"
            label="Recurso"
            value={value.resourceId ?? ''}
            onChange={(event) => {
              onChange({ ...value, resourceId: event.target.value || undefined });
            }}
            options={[
              { value: '', label: 'Todos' },
              ...options.map((resource) => ({ value: resource.id, label: resource.name })),
            ]}
          />
        </div>
        <div role="group" aria-label="Datas" className="flex min-w-0 flex-col items-center gap-2">
          <span className="self-start text-sm font-medium">Datas</span>
          <AgendaRangeCalendar
            from={value.from}
            to={value.to}
            // Ocupa a coluna da direita (40% do cartão); os dias esticam junto.
            className="w-full"
            onSelect={(from, to) => {
              onChange({ ...value, from, to });
            }}
          />
          <p aria-live="polite" className="text-center text-sm text-muted-foreground">
            {datesText(value)}
          </p>
        </div>
      </div>
      {filtered && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="self-start"
          onClick={() => {
            onChange({});
          }}
        >
          Limpar filtros
        </Button>
      )}
    </>
  );
}
