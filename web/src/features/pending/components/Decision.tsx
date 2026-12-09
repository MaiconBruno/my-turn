import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Button } from '@/components/ui/button';
import { FieldInput } from '@/components/shared/FieldInput';
import { teamKeys } from '@/features/teams/queries';
import { userKeys } from '@/features/users/queries';
import { useAction } from '@/lib/use-action';
import { acceptPending, refusePending } from '../api';
import { pendingKeys } from '../queries';
import type { PendingType } from '../types';

const CHANGED = [pendingKeys.all, teamKeys.all, userKeys.all];

/** Aceitar, ou recusar com motivo opcional (RF62). */
export function Decision({ type, id, label }: { type: PendingType; id: string; label: string }) {
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState('');
  const accept = useAction(() => acceptPending(type, id), CHANGED);
  const refuse = useAction(() => refusePending(type, id, reason.trim()), CHANGED);
  const busy = accept.isPending || refuse.isPending;

  return (
    <span className="flex flex-col items-end gap-2">
      {refusing ? (
        <span className="flex flex-wrap justify-end gap-2">
          <FieldInput
            aria-label={`Motivo da recusa de ${label}`}
            placeholder="Motivo (opcional)"
            maxLength={300}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
            }}
          />
          <Button
            variant="destructive"
            size="sm"
            disabled={busy}
            onClick={() => {
              refuse.mutate();
            }}
          >
            Confirmar recusa
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setRefusing(false);
            }}
          >
            Voltar
          </Button>
        </span>
      ) : (
        <span className="flex gap-2">
          <Button
            size="sm"
            aria-label={`Aceitar ${label}`}
            disabled={busy}
            onClick={() => {
              accept.mutate();
            }}
          >
            Aceitar
          </Button>
          <Button
            variant="outline"
            size="sm"
            aria-label={`Recusar ${label}`}
            onClick={() => {
              setRefusing(true);
            }}
          >
            Recusar
          </Button>
        </span>
      )}
      <ErrorAlert errors={[accept.error, refuse.error]} />
    </span>
  );
}
