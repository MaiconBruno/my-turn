import type { Resource } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { ResourceSummary } from './ResourceSummary';

/** Conteúdo do cartão de um recurso nas grades: ícone, nome e resumo. */
export function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <CategoryIcon category={resource.category} size="small" />
        <strong className="min-w-0">{resource.name}</strong>
      </div>
      <ResourceSummary resource={resource} />
    </div>
  );
}
