import { createFileRoute } from '@tanstack/react-router';
import { UsersPage } from '@/features/users/components/UsersPage';
import { toPage } from '@/lib/pagination';

interface Search {
  equipe?: string;
  pagina?: number;
  convites?: number;
}

export const Route = createFileRoute('/_app/_staff/usuarios')({
  // Chaves sempre presentes: sem isso o valor inválido da URL passaria adiante.
  validateSearch: ({ equipe, pagina, convites }: Record<string, unknown>): Search => ({
    equipe: typeof equipe === 'string' && /^(none|[\w-]{1,36})$/.test(equipe) ? equipe : undefined,
    pagina: toPage(pagina),
    convites: toPage(convites),
  }),
  component: UsersRoute,
});

function UsersRoute() {
  const { equipe, pagina, convites } = Route.useSearch();
  const navigate = Route.useNavigate();
  const change = (next: Search) =>
    void navigate({ search: (prev) => ({ ...prev, ...next }), resetScroll: false });
  return (
    <UsersPage
      teamId={equipe}
      onTeamChange={(value) => {
        change({ equipe: value, pagina: undefined });
      }}
      page={pagina ?? 1}
      onPageChange={(page) => {
        change({ pagina: toPage(page) });
      }}
      invitationsPage={convites ?? 1}
      onInvitationsPageChange={(page) => {
        change({ convites: toPage(page) });
      }}
    />
  );
}
