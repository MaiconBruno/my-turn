import { periodOf, STATUS_LABELS } from '../labels';
import type { Reservation } from '../types';

export function ReservationSummary({
  reservation,
  showOwner,
}: {
  reservation: Reservation;
  showOwner: boolean;
}) {
  return (
    <span className="flex flex-col text-sm">
      <strong>{reservation.resource.name}</strong>
      <span>{periodOf(reservation)}</span>
      <span className="text-muted-foreground">
        {[
          STATUS_LABELS[reservation.status],
          showOwner && reservation.owner.name,
          reservation.quantity && `${String(reservation.quantity)} unidade(s)`,
          // RF38: participação aparece identificada.
          reservation.participating && `participação (reserva de ${reservation.owner.name})`,
        ]
          .filter(Boolean)
          .join(' · ')}
      </span>
      {reservation.statusReason && (
        <span className="text-muted-foreground">Motivo: {reservation.statusReason}</span>
      )}
    </span>
  );
}
