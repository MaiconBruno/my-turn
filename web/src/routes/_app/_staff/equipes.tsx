import { createFileRoute } from '@tanstack/react-router';
import { useIsManager } from '@/features/auth/queries';
import { ManagerTeamsPage } from '@/features/teams/components/ManagerTeamsPage';
import { TeamsPage } from '@/features/teams/components/TeamsPage';
import { toPage } from '@/lib/pagination';

interface Search {
  equipe?: string;
  pagina?: number;
  transferencias?: number;
  pedidos?: number;
}

export const Route = createFileRoute('/_app/_staff/equipes')({
  validateSearch: ({
    equipe,
    pagina,
    transferencias,
    pedidos,
  }: Record<string, unknown>): Search => ({
    equipe: typeof equipe === 'string' && /^[\w-]{1,36}$/.test(equipe) ? equipe : undefined,
    pagina: toPage(pagina),
    transferencias: toPage(transferencias),
    pedidos: toPage(pedidos),
  }),
  component: TeamsRoute,
});

function TeamsRoute() {
  const { equipe, pagina, transferencias, pedidos } = Route.useSearch();
  const navigate = Route.useNavigate();
  const isManager = useIsManager();
  const change = (next: Search) =>
    void navigate({ search: (prev) => ({ ...prev, ...next }), resetScroll: false });
  const onPageChange = (page: number) => {
    change({ pagina: toPage(page) });
  };

  if (!isManager) {
    return (
      <TeamsPage
        page={pagina ?? 1}
        onPageChange={onPageChange}
        teamId={equipe}
        onTeamSelect={(value) => {
          change({ equipe: value });
        }}
      />
    );
  }
  return (
    <ManagerTeamsPage
      teamId={equipe}
      onTeamSelect={(value) => {
        change({ equipe: value });
      }}
      page={pagina ?? 1}
      onPageChange={onPageChange}
      transfersPage={transferencias ?? 1}
      onTransfersPageChange={(page) => {
        change({ transferencias: toPage(page) });
      }}
      requestsPage={pedidos ?? 1}
      onRequestsPageChange={(page) => {
        change({ pedidos: toPage(page) });
      }}
    />
  );
}
