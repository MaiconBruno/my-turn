import { AlertDialog } from 'radix-ui';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Button } from '@/components/ui/button';
import { useAction } from '@/lib/use-action';
import { markRead } from '../api';
import { notificationKeys, useSummary } from '../queries';

/** UC09, RF13, RF76: o aviso de mudança de equipe só sai com a confirmação. */
export function TeamChangeDialog() {
  const change = useSummary().data?.teamChange;
  const confirm = useAction(markRead, [notificationKeys.all]);
  if (!change) return null;

  return (
    <AlertDialog.Root open>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <AlertDialog.Content
          // Esc não dispensa o aviso.
          onEscapeKeyDown={(event) => {
            event.preventDefault();
          }}
          className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg border bg-background p-4"
        >
          <AlertDialog.Title className="text-lg font-medium">Mudança de equipe</AlertDialog.Title>
          <AlertDialog.Description>{change.message}</AlertDialog.Description>
          <ErrorAlert errors={[confirm.error]} />
          <Button
            disabled={confirm.isPending}
            onClick={() => {
              confirm.mutate(change.id);
            }}
          >
            Confirmar leitura
          </Button>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
