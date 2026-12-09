import { Badge } from '@/components/ui/badge';
import { cn } from 'cn';

/** Texto e cor de cada estado de reserva. As cores são os tokens `status-*` (AA, ADR 0015). */
const STATUS: Record<string, { label: string; className: string }> = {
  pending: {
    label: 'Aguardando aprovação',
    className: 'bg-status-pending text-status-pending-foreground',
  },
  confirmed: {
    label: 'Confirmada',
    className: 'bg-status-confirmed text-status-confirmed-foreground',
  },
  refused: { label: 'Recusada', className: 'bg-status-refused text-status-refused-foreground' },
  cancelled: {
    label: 'Cancelada',
    className: 'bg-status-cancelled text-status-cancelled-foreground',
  },
};

// A API e o banco escrevem `canceled`; o token de cor se chama `status-cancelled`.
STATUS.canceled = STATUS.cancelled as { label: string; className: string };

/** Selo de estado de reserva. Estado desconhecido aparece neutro, sem inventar cor. */
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const entry = STATUS[status];
  return (
    <Badge className={cn('border-0', entry?.className ?? 'bg-muted text-foreground', className)}>
      {entry?.label ?? 'Status desconhecido'}
    </Badge>
  );
}
