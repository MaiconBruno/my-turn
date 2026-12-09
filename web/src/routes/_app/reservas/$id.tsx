import { createFileRoute } from '@tanstack/react-router';
import { ReservationPage } from '@/features/reservations/components/ReservationPage';

export const Route = createFileRoute('/_app/reservas/$id')({ component: ReservationRoute });

function ReservationRoute() {
  const { id } = Route.useParams();
  return <ReservationPage key={id} id={id} />;
}
