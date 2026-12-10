import { createFileRoute } from '@tanstack/react-router';
import { UsersPage } from '@/features/users/components/UsersPage';

export const Route = createFileRoute('/_app/_staff/usuarios')({
  // Chave sempre presente: sem isso o valor inválido da URL passaria adiante.
  validateSearch: ({ equipe }: Record<string, unknown>): { equipe?: string } => ({
    equipe: typeof equipe === 'string' && /^(none|[\w-]{1,36})$/.test(equipe) ? equipe : undefined,
  }),
  component: UsersRoute,
});

function UsersRoute() {
  const { equipe } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <UsersPage
      teamId={equipe}
      onTeamChange={(value) =>
        void navigate({ search: value ? { equipe: value } : {}, resetScroll: false })
      }
    />
  );
}
