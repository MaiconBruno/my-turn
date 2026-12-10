import { createFileRoute } from '@tanstack/react-router';
import { PendingPage } from '@/features/pending/components/PendingPage';
import { PENDING_LABELS } from '@/features/pending/labels';
import type { PendingType } from '@/features/pending/types';
import {
  fromSearch,
  parseFilterSearch,
  toSearch,
  type FilterSearch,
} from '@/features/reservations/filters';
import { toPage } from '@/lib/pagination';

interface Search extends Omit<FilterSearch, 'situacao'> {
  tipo?: PendingType;
  equipe?: string;
  pagina?: number;
  transferencias?: number;
  pedidos?: number;
}

export const Route = createFileRoute('/_app/_staff/pendencias')({
  // Chaves sempre presentes: sem isso o valor inválido da URL passaria adiante.
  validateSearch: (search: Record<string, unknown>): Search => {
    const { categoria, recurso, de, ate } = parseFilterSearch(search);
    const { tipo, equipe } = search;
    return {
      tipo: Object.hasOwn(PENDING_LABELS, String(tipo)) ? (tipo as PendingType) : undefined,
      equipe: typeof equipe === 'string' && /^[\w-]{1,36}$/.test(equipe) ? equipe : undefined,
      categoria,
      recurso,
      de,
      ate,
      pagina: toPage(search.pagina),
      transferencias: toPage(search.transferencias),
      pedidos: toPage(search.pedidos),
    };
  },
  component: PendingRoute,
});

function PendingRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <PendingPage
      filters={{
        ...fromSearch(search),
        type: search.tipo,
        teamId: search.equipe,
        pages: {
          reservations: search.pagina ?? 1,
          transfers: search.transferencias ?? 1,
          managerRequests: search.pedidos ?? 1,
        },
      }}
      onChange={({ type, teamId, pages, ...filters }) =>
        void navigate({
          search: {
            ...toSearch(filters),
            tipo: type,
            equipe: teamId,
            pagina: toPage(pages.reservations),
            transferencias: toPage(pages.transfers),
            pedidos: toPage(pages.managerRequests),
          },
          resetScroll: false,
        })
      }
    />
  );
}
