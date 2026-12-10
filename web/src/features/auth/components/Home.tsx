import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { BentoCard } from '@/components/shared/bento/BentoCard';
import { BentoGrid } from '@/components/shared/bento/BentoGrid';
import { Page } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { Button } from '@/components/ui/button';
import { ReservationSummary } from '@/features/reservations/components/ReservationSummary';
import { useMine } from '@/features/reservations/queries';
import { ROLE_LABELS } from '../labels';
import { sessionQuery } from '../queries';
import { BlockedNotice } from '@/components/shared/BlockedNotice';

/** Página inicial: as próximas reservas da pessoa (UC20) e o atalho para reservar. */
export function Home() {
  const { data: user } = useSuspenseQuery(sessionQuery);
  // O filtro é da API: cancelada não pode ocupar lugar na página.
  const mine = useMine({ scope: 'upcoming', page: 1, status: 'pending,confirmed' });
  const next = mine.data?.items.slice(0, 5);

  return (
    <Page title={`Olá, ${user?.name ?? ''}`}>
      <BentoGrid>
        <BentoCard title="Reservar" surface="highlight">
          <p className="text-muted-foreground">{user && ROLE_LABELS[user.role]}</p>
          {user?.isBlocked ? (
            <BlockedNotice />
          ) : (
            <Button asChild className="self-start">
              <Link to="/reservas/nova">Nova reserva</Link>
            </Button>
          )}
        </BentoCard>
        <BentoCard title="Próximas reservas" span="wide">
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
        </BentoCard>
      </BentoGrid>
    </Page>
  );
}
