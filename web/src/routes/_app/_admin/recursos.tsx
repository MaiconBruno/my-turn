import { createFileRoute } from '@tanstack/react-router';
import { ResourcesPage } from '@/features/resources/components/ResourcesPage';
import { CATEGORY_LABELS } from '@/features/resources/schemas';
import type { Category } from '@/features/resources/types';

export const Route = createFileRoute('/_app/_admin/recursos')({
  // Chave sempre presente: sem isso o valor inválido da URL passaria adiante.
  validateSearch: ({ categoria }: Record<string, unknown>): { categoria?: Category } => ({
    categoria: Object.hasOwn(CATEGORY_LABELS, String(categoria))
      ? (categoria as Category)
      : undefined,
  }),
  component: ResourcesRoute,
});

function ResourcesRoute() {
  const { categoria } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <ResourcesPage
      category={categoria}
      onCategoryChange={(value) => void navigate({ search: value ? { categoria: value } : {} })}
    />
  );
}
