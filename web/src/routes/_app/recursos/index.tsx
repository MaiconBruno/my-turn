import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { sessionQuery } from '@/features/auth/queries';
import { CatalogPage } from '@/features/resources/components/CatalogPage';
import { ResourcesPage } from '@/features/resources/components/ResourcesPage';
import { toCategory } from '@/features/resources/schemas';
import type { Category } from '@/features/resources/types';
import { toPage } from '@/lib/pagination';

export const Route = createFileRoute('/_app/recursos/')({
  // Chaves sempre presentes: sem isso o valor inválido da URL passaria adiante.
  validateSearch: ({
    categoria,
    pagina,
  }: Record<string, unknown>): { categoria?: Category; pagina?: number } => ({
    categoria: toCategory(categoria),
    pagina: toPage(pagina),
  }),
  component: ResourcesRoute,
});

function ResourcesRoute() {
  const { categoria, pagina } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: user } = useSuspenseQuery(sessionQuery);
  // O administrador cadastra; os demais consultam (UC13).
  const Screen = user?.role === 'admin' ? ResourcesPage : CatalogPage;
  return (
    <Screen
      category={categoria}
      onCategoryChange={(value) =>
        void navigate({ search: value ? { categoria: value } : {}, resetScroll: false })
      }
      page={pagina ?? 1}
      onPageChange={(page) =>
        void navigate({ search: { categoria, pagina: toPage(page) }, resetScroll: false })
      }
    />
  );
}
