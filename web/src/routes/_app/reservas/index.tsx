import { createFileRoute } from '@tanstack/react-router';
import { ReservationsPage } from '@/features/reservations/components/ReservationsPage';
import {
  fromSearch,
  parseFilterSearch,
  toSearch,
  type FilterSearch,
} from '@/features/reservations/filters';
import { toPage } from '@/lib/pagination';

interface Search extends FilterSearch {
  lista?: 'equipe';
  periodo?: 'anteriores';
  equipe?: string;
  pagina?: number;
}

export const Route = createFileRoute('/_app/reservas/')({
  // Chaves sempre presentes: sem isso o valor inválido da URL passaria adiante.
  validateSearch: (search: Record<string, unknown>): Search => ({
    ...parseFilterSearch(search),
    lista: search.lista === 'equipe' ? search.lista : undefined,
    periodo: search.periodo === 'anteriores' ? search.periodo : undefined,
    equipe:
      typeof search.equipe === 'string' && /^[\w-]{1,36}$/.test(search.equipe)
        ? search.equipe
        : undefined,
    pagina: toPage(search.pagina),
  }),
  component: ReservationsRoute,
});

function ReservationsRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <ReservationsPage
      filters={{
        ...fromSearch(search),
        team: search.lista === 'equipe',
        scope: search.periodo ? 'past' : 'upcoming',
        teamId: search.equipe,
        page: search.pagina ?? 1,
      }}
      onChange={({ team, scope, teamId, page, ...filters }) =>
        void navigate({
          search: {
            ...toSearch(filters),
            lista: team ? 'equipe' : undefined,
            periodo: scope === 'past' ? 'anteriores' : undefined,
            equipe: teamId,
            pagina: toPage(page),
          },
          resetScroll: false,
        })
      }
    />
  );
}
