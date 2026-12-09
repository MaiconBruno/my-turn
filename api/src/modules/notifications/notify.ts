import type { NotificationType, Prisma } from '@prisma/client';
import type { TransactionClient } from '../../common/prisma/prisma.service';

/** Uma cópia por destinatário, na transação do evento (RF44). */
export async function notify(
  tx: TransactionClient,
  userIds: string[],
  type: NotificationType,
  message: string,
  payload: Prisma.InputJsonObject = {},
): Promise<void> {
  const recipients = [...new Set(userIds)];
  if (recipients.length === 0) return;
  await tx.notification.createMany({
    data: recipients.map((userId) => ({ userId, type, message, payload })),
  });
}
