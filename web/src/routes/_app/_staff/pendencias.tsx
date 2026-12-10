import { createFileRoute } from '@tanstack/react-router';
import { PendingPage } from '@/features/pending/components/PendingPage';
import { PENDING_LABELS } from '@/features/pending/labels';
import type { PendingType } from '@/features/pending/types';

interface Search {
  tipo?: PendingType;
  equipe?: string;
}

export const Route = createFileRoute('/_app/_staff/pendencias')({
  // Chaves sempre presentes: sem isso o valor inválido da URL passaria adiante.
  validateSearch: ({ tipo, equipe }: Record<string, unknown>): Search => ({
    tipo: Object.hasOwn(PENDING_LABELS, String(tipo)) ? (tipo as PendingType) : undefined,
    equipe: typeof equipe === 'string' && /^[\w-]{1,36}$/.test(equipe) ? equipe : undefined,
  }),
  component: PendingRoute,
});

function PendingRoute() {
  const { tipo, equipe } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <PendingPage
      type={tipo}
      teamId={equipe}
      onTypeChange={(value) =>
        void navigate({ search: { tipo: value, equipe }, resetScroll: false })
      }
      onTeamChange={(value) =>
        void navigate({ search: { tipo, equipe: value }, resetScroll: false })
      }
    />
  );
}
