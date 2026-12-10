import { Link } from '@tanstack/react-router';
import { Bell } from 'lucide-react';
import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useAction } from '@/lib/use-action';
import { markAllRead, markRead } from '../api';
import { notificationKeys, useNotifications, useSummary } from '../queries';
import { NotificationItem } from './NotificationItem';

/** UC22, RF41–RF44: sininho com o contador e o resumo de até 5 avisos. */
export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const unread = useSummary().data?.unread ?? 0;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Notificações: ${String(unread)} não lida(s)`}
        >
          <Bell aria-hidden className="size-5" />
          {unread > 0 && (
            <span
              aria-hidden
              className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] leading-none font-semibold text-white"
            >
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={4}
        collisionPadding={8}
        aria-label="Últimos avisos"
        className="flex w-80 max-w-[calc(100vw-1rem)] flex-col gap-3 rounded-lg border-0 bg-background p-3 shadow-card"
      >
        <Latest
          onNavigate={() => {
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function Latest({ onNavigate }: { onNavigate: () => void }) {
  const latest = useNotifications();
  // RF43: o resumo mostra até 5.
  const items = latest.data?.items.slice(0, 5);
  const read = useAction(markRead, [notificationKeys.all]);
  const readAll = useAction(markAllRead, [notificationKeys.all]);

  return (
    <>
      <ErrorAlert errors={[latest.error, read.error, readAll.error]} />
      {!latest.data && !latest.error && <p className="text-sm">Carregando…</p>}
      {items?.length === 0 && <p className="text-sm">Nenhuma notificação.</p>}
      <ul className="flex flex-col gap-3">
        {items?.map((notification) => (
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
        <Button
          type="button"
          variant="link"
          size="xs"
          className="h-auto p-0 underline"
          onClick={() => {
            readAll.mutate();
          }}
        >
          Marcar todas como lidas
        </Button>
      </div>
    </>
  );
}
