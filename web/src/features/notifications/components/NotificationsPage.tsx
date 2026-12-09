import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Page, Section } from '@/components/shared/Page';
import { Button } from '@/components/ui/button';
import { formatLongDay, toDate } from '@/lib/date';
import { useAction } from '@/lib/use-action';
import { markAllRead, markRead } from '../api';
import { notificationKeys, useNotifications } from '../queries';
import type { Notification } from '../types';
import { NotificationItem } from './NotificationItem';

/** UC22, RF43: linha do tempo dos avisos, agrupada por dia. */
export function NotificationsPage() {
  const list = useNotifications();
  const read = useAction(markRead, [notificationKeys.all]);
  const readAll = useAction(markAllRead, [notificationKeys.all]);
  const days = new Map<string, Notification[]>();
  for (const notification of list.data ?? []) {
    const day = toDate(notification.createdAt);
    days.set(day, [...(days.get(day) ?? []), notification]);
  }

  return (
    <Page title="Notificações">
      <Button
        variant="outline"
        className="self-start"
        disabled={readAll.isPending}
        onClick={() => {
          readAll.mutate();
        }}
      >
        Marcar todas como lidas
      </Button>
      <ErrorAlert errors={[list.error, read.error, readAll.error]} />
      {!list.data && !list.error && <p className="text-muted-foreground">Carregando…</p>}
      {list.data?.length === 0 && <p className="text-muted-foreground">Nenhuma notificação.</p>}
      {[...days].map(([day, notifications]) => (
        <Section key={day} title={formatLongDay(day)}>
          <ul className="flex flex-col divide-y">
            {notifications.map((notification) => (
              <li key={notification.id} className="py-2">
                <NotificationItem
                  notification={notification}
                  onRead={(id) => {
                    read.mutate(id);
                  }}
                />
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </Page>
  );
}
