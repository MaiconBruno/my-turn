import { createFileRoute } from '@tanstack/react-router';
import { ReservationsPage } from '@/features/reservations/components/ReservationsPage';

interface Search {
  lista?: 'equipe';
  periodo?: 'anteriores';
  equipe?: string;
}

export const Route = createFileRoute('/_app/reservas/')({
  // Chaves sempre presentes: sem isso o valor inválido da URL passaria adiante.
  validateSearch: ({ lista, periodo, equipe }: Record<string, unknown>): Search => ({
    lista: lista === 'equipe' ? lista : undefined,
    periodo: periodo === 'anteriores' ? periodo : undefined,
    equipe: typeof equipe === 'string' && /^[\w-]{1,36}$/.test(equipe) ? equipe : undefined,
  }),
  component: ReservationsRoute,
});

function ReservationsRoute() {
  const { lista, periodo, equipe } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <ReservationsPage
      team={lista === 'equipe'}
      scope={periodo ? 'past' : 'upcoming'}
      teamId={equipe}
      onChange={({ team, scope, teamId }) =>
        void navigate({
          search: {
            lista: team ? 'equipe' : undefined,
            periodo: scope === 'past' ? 'anteriores' : undefined,
            equipe: teamId,
          },
          resetScroll: false,
        })
      }
    />
  );
}
