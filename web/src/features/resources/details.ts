import { CATEGORY_LABELS } from './schemas';
import type { Resource } from './types';

export const resourceDetails = (resource: Resource): string =>
  [
    CATEGORY_LABELS[resource.category],
    resource.location,
    resource.capacity && `${String(resource.capacity)} lugar(es)`,
    resource.model,
    resource.plate && `Placa ${resource.plate}`,
    resource.quantity && `${String(resource.quantity)} unidade(s)`,
    !resource.isActive && 'inativo',
  ]
    .filter(Boolean)
    .join(' · ');
