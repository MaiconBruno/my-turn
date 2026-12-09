import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Page, Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { Button } from '@/components/ui/button';
import { ReservationSummary } from '@/features/reservations/components/ReservationSummary';
import { useMine } from '@/features/reservations/queries';
import { messageFor } from '@/lib/errors';
import { ROLE_LABELS } from '../labels';
import { sessionQuery } from '../queries';

/** Página inicial: as próximas reservas da pessoa (UC20) e o atalho para reservar. */
export function Home() {
  const { data: user } = useSuspenseQuery(sessionQuery);
  const mine = useMine('upcoming');
  const next = mine.data
    ?.filter((item) => item.status === 'pending' || item.status === 'confirmed')
    .slice(0, 5);

  return (
    <Page title={`Olá, ${user?.name ?? ''}`}>
      <p className="text-muted-foreground">{user && ROLE_LABELS[user.role]}</p>
      {user?.isBlocked ? (
        <p role="status" className="text-destructive">
          {messageFor('USER_BLOCKED')}
        </p>
      ) : (
        <Button asChild className="self-start">
          <Link to="/reservas/nova">Nova reserva</Link>
        </Button>
      )}
      <Section title="Próximas reservas">
        <QueryList
          label="Próximas reservas"
          query={mine}
          items={next}
          empty="Você não tem reservas marcadas."
        >
          {(reservation) => (
            <>
              <ReservationSummary reservation={reservation} showOwner={false} />
              <Button asChild variant="outline" size="sm">
                <Link
                  to="/reservas/$id"
                  params={{ id: reservation.id }}
                  aria-label={`Abrir ${reservation.resource.name}`}
                >
                  Abrir
                </Link>
              </Button>
            </>
          )}
        </QueryList>
      </Section>
    </Page>
  );
}
