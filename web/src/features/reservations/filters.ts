import { toCategory } from '@/features/resources/schemas';
import type { Category } from '@/features/resources/types';
import { isDate } from '@/lib/date';
import type { Status } from './types';

/** RF90: filtros das listas de reservas, com os nomes que a API espera. */
export interface ReservationFilterValues {
  status?: Status;
  category?: Category;
  resourceId?: string;
  from?: string;
  to?: string;
}

/** Os mesmos filtros com os nomes que aparecem na URL. */
export interface FilterSearch {
  situacao?: Status;
  categoria?: Category;
  recurso?: string;
  de?: string;
  ate?: string;
}

export const STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: 'pending', label: 'Aguardando aprovação' },
  { value: 'confirmed', label: 'Confirmada' },
  { value: 'refused', label: 'Recusada' },
  { value: 'canceled', label: 'Cancelada' },
];

const asId = (value: unknown): string | undefined =>
  typeof value === 'string' && /^[\w-]{1,36}$/.test(value) ? value : undefined;

/** Valor inválido na URL é ignorado. */
export const parseFilterSearch = (search: Record<string, unknown>): FilterSearch => ({
  situacao: STATUS_OPTIONS.find((option) => option.value === search.situacao)?.value,
  categoria: toCategory(search.categoria),
  recurso: asId(search.recurso),
  de: isDate(search.de) ? search.de : undefined,
  ate: isDate(search.ate) ? search.ate : undefined,
});

export const fromSearch = (search: FilterSearch): ReservationFilterValues => ({
  status: search.situacao,
  category: search.categoria,
  resourceId: search.recurso,
  from: search.de,
  to: search.ate,
});

export const toSearch = (filters: ReservationFilterValues): FilterSearch => ({
  situacao: filters.status,
  categoria: filters.category,
  recurso: filters.resourceId,
  de: filters.from,
  ate: filters.to,
});
