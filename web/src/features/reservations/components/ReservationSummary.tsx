import { StatusBadge } from '@/components/shared/StatusBadge';
import { periodOf } from '../labels';
import type { Reservation } from '../types';

export function ReservationSummary({
  reservation,
  showOwner,
}: {
  reservation: Reservation;
  showOwner: boolean;
}) {
  const details = [
    showOwner && reservation.owner.name,
    reservation.quantity && `${String(reservation.quantity)} unidade(s)`,
    // RF38: participação aparece identificada.
    reservation.participating && `participação (reserva de ${reservation.owner.name})`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <span className="flex flex-col gap-0.5 text-sm">
      <strong>{reservation.resource.name}</strong>
      <span>{periodOf(reservation)}</span>
      <span className="flex flex-wrap items-center gap-2 text-muted-foreground">
        <StatusBadge status={reservation.status} />
        {details && <span>{details}</span>}
      </span>
      {reservation.statusReason && (
        <span className="text-muted-foreground">Motivo: {reservation.statusReason}</span>
      )}
    </span>
  );
}
