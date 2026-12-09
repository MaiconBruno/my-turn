import { messageFor } from '@/lib/errors';

/** Aviso de conta bloqueada para reservas (RF80). Aparece onde a pessoa tentaria reservar. */
export function BlockedNotice() {
  return (
    <p role="status" className="text-destructive">
      {messageFor('USER_BLOCKED')}
    </p>
  );
}
