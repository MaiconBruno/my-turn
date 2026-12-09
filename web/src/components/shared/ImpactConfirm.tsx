import { useQuery, type QueryKey } from '@tanstack/react-query';
import { useId } from 'react';
import { Button } from '@/components/ui/button';
import { formatPeriod } from '@/lib/date';
import { useAction } from '@/lib/use-action';
import { ErrorAlert } from './ErrorAlert';

export interface ImpactItem {
  reservationId: string;
  resourceName: string;
  ownerName: string;
  startAt: string;
  endAt: string;
  effect: 'cancel' | 'leave';
}

interface Props {
  title: string;
  description: string;
  preview: () => Promise<ImpactItem[]>;
  execute: () => Promise<unknown>;
  invalidates: QueryKey[];
  onClose: () => void;
}

/**
 * Confirmação das ações que podem cancelar reservas: mostra a prévia e só então executa.
 * A lista que vale é a que a API refaz na hora (RNF28).
 */
export function ImpactConfirm(props: Props) {
  const titleId = useId();
  const impact = useQuery({
    queryKey: ['impact', titleId],
    queryFn: props.preview,
    gcTime: 0,
  });
  const action = useAction(props.execute, props.invalidates);

  return (
    <div
      role="alertdialog"
      aria-labelledby={titleId}
      className="flex flex-col gap-3 rounded-lg bg-destructive/5 p-4 shadow-card ring-1 ring-destructive/40"
    >
      <h2 id={titleId} className="font-medium">
        {props.title}
      </h2>
      <p className="text-sm text-muted-foreground">{props.description}</p>
      {!impact.data && !impact.error && <p>Conferindo as reservas afetadas…</p>}
      {impact.data?.length === 0 && <p className="text-sm">Nenhuma reserva futura é afetada.</p>}
      {impact.data && impact.data.length > 0 && (
        <ul aria-label="Reservas afetadas" className="list-disc pl-5 text-sm">
          {impact.data.map((item) => (
            <li key={item.reservationId}>
              {item.resourceName} — {item.ownerName}, {formatPeriod(item.startAt, item.endAt)}
              {item.effect === 'leave' ? ' (sai só a participação)' : ' (será cancelada)'}
            </li>
          ))}
        </ul>
      )}
      <ErrorAlert errors={[impact.error, action.error]} />
      <div className="flex gap-2">
        <Button
          variant="destructive"
          disabled={!impact.data || action.isPending}
          onClick={() => {
            action.mutate(undefined, { onSuccess: props.onClose });
          }}
        >
          Confirmar
        </Button>
        <Button variant="outline" onClick={props.onClose}>
          Voltar
        </Button>
      </div>
    </div>
  );
}
