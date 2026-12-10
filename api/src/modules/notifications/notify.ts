import type { NotificationType, Prisma } from '@prisma/client';
import type { TransactionClient } from '../../common/prisma/prisma.service';
import { redactor } from '../../common/privacy/redact-name';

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

/**
 * Vai no `payload` de todo aviso cuja mensagem cita alguém pelo nome, para a anonimização achar
 * e apagar o nome (RF81).
 */
export const named = ({ id, name }: { id: string; name: string }) => ({ person: { id, name } });

/** RF81: troca o nome de quem saiu nos avisos já gravados. */
export async function forgetName(
  tx: TransactionClient,
  personId: string,
  placeholder: string,
): Promise<void> {
  const mentions = await tx.notification.findMany({
    where: { payload: { path: ['person', 'id'], equals: personId } },
  });
  for (const { id, message, payload } of mentions) {
    const { person, ...rest } = payload as { person: { name: string } } & Prisma.JsonObject;
    await tx.notification.update({
      where: { id },
      data: { message: redactor(person, placeholder)(message), payload: rest },
    });
  }
}
