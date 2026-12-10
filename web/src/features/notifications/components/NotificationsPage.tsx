import { Loading } from '@/components/shared/Loading';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { BENTO_GRID_GAP, BentoCard } from '@/components/shared/bento/BentoCard';
import { Page, Section } from '@/components/shared/Page';
import { Pager } from '@/components/shared/Pager';
import { Button } from '@/components/ui/button';
import { formatLongDay, toDate } from '@/lib/date';
import { useAction } from '@/lib/use-action';
import { markAllRead, markRead } from '../api';
import { notificationKeys, useNotifications } from '../queries';
import type { Notification } from '../types';
import { NotificationItem } from './NotificationItem';

/**
 * UC22, RF43: linha do tempo dos avisos, um cartão por dia. Cada aviso tem um ponto na linha:
 * cheio na cor de marca quando não lido, apagado quando lido (o texto "Não lida" continua
 * no item, então o estado não depende só da cor).
 */
export function NotificationsPage({
  page,
  onPageChange,
}: {
  page: number;
  onPageChange: (page: number) => void;
}) {
  const list = useNotifications(page);
  const read = useAction(markRead, [notificationKeys.all]);
  const readAll = useAction(markAllRead, [notificationKeys.all]);
  const days = new Map<string, Notification[]>();
  for (const notification of list.data?.items ?? []) {
    const day = toDate(notification.createdAt);
    days.set(day, [...(days.get(day) ?? []), notification]);
  }

  return (
    <Page title="Notificações">
      <Section title="Avisos">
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
        {!list.data && !list.error && <Loading />}
        {list.data?.total === 0 && <p className="text-muted-foreground">Nenhuma notificação.</p>}
      </Section>
      <div className={`flex flex-col ${BENTO_GRID_GAP}`}>
        {[...days].map(([day, notifications]) => (
          <BentoCard key={day} title={formatLongDay(day)}>
            <ul className="flex flex-col">
              {notifications.map((notification) => (
                <li
                  key={notification.id}
                  className="relative border-l-2 border-border pb-4 pl-5 last:pb-0"
                >
                  <span
                    aria-hidden="true"
                    className={
                      notification.readAt
                        ? 'absolute top-1.5 -left-[7px] size-3 rounded-full bg-border'
                        : 'absolute top-1.5 -left-[7px] size-3 rounded-full bg-primary'
                    }
                  />
                  <NotificationItem
                    notification={notification}
                    onRead={(id) => {
                      read.mutate(id);
                    }}
                  />
                </li>
              ))}
            </ul>
          </BentoCard>
        ))}
      </div>
      <Pager
        label="Notificações"
        page={page}
        data={list.data}
        onPageChange={onPageChange}
        stale={list.isPlaceholderData}
      />
    </Page>
  );
}
