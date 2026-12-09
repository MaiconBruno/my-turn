import { Link } from '@tanstack/react-router';
import { Popover } from 'radix-ui';
import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Button } from '@/components/ui/button';
import { useAction } from '@/lib/use-action';
import { markAllRead, markRead } from '../api';
import { notificationKeys, useNotifications, useSummary } from '../queries';
import { NotificationItem } from './NotificationItem';

/** UC22, RF41–RF44: sininho com o contador e o resumo de até 5 avisos. */
export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const unread = useSummary().data?.unread ?? 0;

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-label={`Notificações: ${String(unread)} não lida(s)`}
        >
          <span aria-hidden>🔔</span>
          {unread > 0 && <span aria-hidden>{unread}</span>}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={4}
          collisionPadding={8}
          aria-label="Últimos avisos"
          className="z-50 flex w-80 max-w-[calc(100vw-1rem)] flex-col gap-3 rounded-lg border bg-background p-3 shadow-md"
        >
          <Latest
            onNavigate={() => {
              setOpen(false);
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function Latest({ onNavigate }: { onNavigate: () => void }) {
  const latest = useNotifications(5);
  const read = useAction(markRead, [notificationKeys.all]);
  const readAll = useAction(markAllRead, [notificationKeys.all]);

  return (
    <>
      <ErrorAlert errors={[latest.error, read.error, readAll.error]} />
      {!latest.data && !latest.error && <p className="text-sm">Carregando…</p>}
      {latest.data?.length === 0 && <p className="text-sm">Nenhuma notificação.</p>}
      <ul className="flex flex-col gap-3">
        {latest.data?.map((notification) => (
          <li key={notification.id}>
            <NotificationItem
              notification={notification}
              onNavigate={onNavigate}
              onRead={(id) => {
                read.mutate(id);
              }}
            />
          </li>
        ))}
      </ul>
      <div className="flex justify-between gap-2 text-sm">
        <Link to="/notificacoes" className="underline" onClick={onNavigate}>
          Ver todas
        </Link>
        <button
          type="button"
          className="underline"
          onClick={() => {
            readAll.mutate();
          }}
        >
          Marcar todas como lidas
        </button>
      </div>
    </>
  );
}
