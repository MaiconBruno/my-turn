import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { sessionQuery } from '@/features/auth/queries';
import { CatalogPage } from '@/features/resources/components/CatalogPage';
import { ResourcesPage } from '@/features/resources/components/ResourcesPage';
import { CATEGORY_LABELS } from '@/features/resources/schemas';
import type { Category } from '@/features/resources/types';

export const Route = createFileRoute('/_app/recursos/')({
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
  const { data: user } = useSuspenseQuery(sessionQuery);
  // O administrador cadastra; os demais consultam (UC13).
  const Screen = user?.role === 'admin' ? ResourcesPage : CatalogPage;
  return (
    <Screen
      category={categoria}
      onCategoryChange={(value) => void navigate({ search: value ? { categoria: value } : {} })}
    />
  );
}
