import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
    <AlertDialog open>
      <AlertDialogContent
        // Esc não dispensa o aviso.
        onEscapeKeyDown={(event) => {
          event.preventDefault();
        }}
        className="max-w-sm border-0 shadow-card"
      >
        <AlertDialogHeader>
          <AlertDialogTitle>Mudança de equipe</AlertDialogTitle>
          <AlertDialogDescription>{change.message}</AlertDialogDescription>
        </AlertDialogHeader>
        <ErrorAlert errors={[confirm.error]} />
        <AlertDialogFooter>
          <Button
            disabled={confirm.isPending}
            onClick={() => {
              confirm.mutate(change.id);
            }}
          >
            Confirmar leitura
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
