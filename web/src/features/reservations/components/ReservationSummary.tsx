import { StatusBadge } from '@/components/shared/StatusBadge';
import { periodOf } from '../labels';
import type { Reservation } from '../types';

export function ReservationSummary({
  reservation,
  showOwner,
  compact = false,
}: {
  reservation: Reservation;
  showOwner: boolean;
  /** Nos cartões da lista: só o nome em destaque, o resto menor e apagado. */
  compact?: boolean;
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
      <span className={compact ? 'text-xs text-muted-foreground' : undefined}>
        {periodOf(reservation)}
      </span>
      <span
        className={`flex flex-wrap items-center gap-2 text-muted-foreground ${compact ? 'text-xs' : ''}`}
      >
        <StatusBadge status={reservation.status} />
        {details && <span>{details}</span>}
      </span>
      {reservation.statusReason && (
        <span className={`text-muted-foreground ${compact ? 'text-xs' : ''}`}>
          Motivo: {reservation.statusReason}
        </span>
      )}
    </span>
  );
}
