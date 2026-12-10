import { CATEGORY_LABELS } from './schemas';
import type { Category, Resource } from './types';

export const CATEGORY_GROUP_LABELS: Record<Category, string> = {
  room: 'Salas',
  workstation: 'Estações de trabalho',
  vehicle: 'Veículos',
  equipment: 'Equipamentos',
};

/** Recursos por categoria, na ordem das categorias; categoria sem recurso não aparece. */
export const groupByCategory = (resources: Resource[]) =>
  (Object.keys(CATEGORY_LABELS) as Category[])
    .map((category) => ({
      category,
      label: CATEGORY_GROUP_LABELS[category],
      items: resources.filter((resource) => resource.category === category),
    }))
    .filter((group) => group.items.length > 0);
