import { createFileRoute } from '@tanstack/react-router';
import { PendingPage } from '@/features/pending/components/PendingPage';
import { PENDING_LABELS } from '@/features/pending/labels';
import type { PendingType } from '@/features/pending/types';

export const Route = createFileRoute('/_app/_admin/pendencias')({
  // Chave sempre presente: sem isso o valor inválido da URL passaria adiante.
  validateSearch: ({ tipo }: Record<string, unknown>): { tipo?: PendingType } => ({
    tipo: Object.hasOwn(PENDING_LABELS, String(tipo)) ? (tipo as PendingType) : undefined,
  }),
  component: PendingRoute,
});

function PendingRoute() {
  const { tipo } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <PendingPage
      type={tipo}
      onTypeChange={(value) => void navigate({ search: value ? { tipo: value } : {} })}
    />
  );
}
