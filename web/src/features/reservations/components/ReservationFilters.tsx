import type { ReactNode } from 'react';
import { DateField } from '@/components/shared/DateField';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { useResourceOptions } from '@/features/resources/queries';
import { CATEGORY_LABELS, toCategory } from '@/features/resources/schemas';
import { STATUS_OPTIONS, type ReservationFilterValues } from '../filters';
import type { Status } from '../types';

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
      <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
        <DateField
          id="filtro-de"
          label="De"
          value={value.from ?? ''}
          onChange={(from) => {
            onChange({ ...value, from });
          }}
        />
        <DateField
          id="filtro-ate"
          label="Até"
          value={value.to ?? ''}
          onChange={(to) => {
            onChange({ ...value, to });
          }}
        />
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
