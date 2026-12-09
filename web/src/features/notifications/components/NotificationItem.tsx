import { Link } from '@tanstack/react-router';
import { formatDateTime } from '@/lib/date';
import type { Notification } from '../types';

interface Props {
  notification: Notification;
  onRead: (id: string) => void;
  /** Quem mostra o aviso por cima da tela fecha ao navegar. */
  onNavigate?: () => void;
}

/** RF44: o aviso fica lido quando a pessoa clica nele. */
export function NotificationItem({ notification, onRead, onNavigate }: Props) {
  const unread = !notification.readAt;
  // Quem saiu da reserva não a abre mais.
  const reservationId =
    notification.type === 'participant_removed' ? undefined : notification.payload?.reservationId;

  return (
    <span className="flex w-full flex-col items-start gap-1 text-sm">
      <button
        type="button"
        className={unread ? 'text-left font-medium' : 'text-left text-muted-foreground'}
        onClick={() => {
          if (unread) onRead(notification.id);
        }}
      >
        {unread && <span className="sr-only">Não lida: </span>}
        {notification.message}
      </button>
      <span className="flex gap-3 text-xs text-muted-foreground">
        {formatDateTime(notification.createdAt)}
        {reservationId && (
          <Link
            to="/reservas/$id"
            params={{ id: reservationId }}
            className="underline"
            onClick={() => {
              if (unread) onRead(notification.id);
              onNavigate?.();
            }}
          >
            Ver reserva
          </Link>
        )}
      </span>
    </span>
  );
}
