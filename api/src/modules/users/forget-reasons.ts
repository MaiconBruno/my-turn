import type { Prisma } from '@prisma/client';
import type { TransactionClient } from '../../common/prisma/prisma.service';

const MARK = 'Motivo:';

const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Troca o nome e o e-mail, sem diferenciar maiúsculas e sem cortar outra palavra no meio. */
export function redactor(person: { name: string; email: string }, placeholder: string) {
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${escape(person.email)}|${escape(person.name)})(?![\\p{L}\\p{N}])`,
    'giu',
  );
  return (text: string): string => text.replace(pattern, placeholder);
}

/**
 * RF81 (ADR 0007): o motivo é texto livre e pode citar quem saiu. Apaga o nome e o e-mail dos
 * motivos de reserva, transferência e pedido de gerência, dos avisos e da auditoria. Nenhum
 * registro é removido: só o trecho com o dado pessoal muda.
 */
export async function forgetInReasons(
  tx: TransactionClient,
  person: { name: string; email: string },
  placeholder: string,
): Promise<void> {
  const redact = redactor(person, placeholder);
  const terms = [person.name, person.email];
  const like = (term: string) => ({ contains: term, mode: 'insensitive' as const });

  const reservations = await tx.reservationStatusControl.findMany({
    where: { OR: terms.map((term) => ({ statusReason: like(term) })) },
    select: { reservationId: true, statusReason: true },
  });
  for (const { reservationId, statusReason } of reservations) {
    await tx.reservationStatusControl.update({
      where: { reservationId },
      data: { statusReason: redact(statusReason ?? '') },
    });
  }

  const requests = { where: { OR: terms.map((term) => ({ reason: like(term) })) } };
  for (const { id, reason } of await tx.teamTransfer.findMany(requests)) {
    await tx.teamTransfer.update({ where: { id }, data: { reason: redact(reason ?? '') } });
  }
  for (const { id, reason } of await tx.teamManagerRequest.findMany(requests)) {
    await tx.teamManagerRequest.update({ where: { id }, data: { reason: redact(reason ?? '') } });
  }

  // No aviso só o que veio depois de "Motivo:" é texto digitado; o resto é do sistema.
  const notifications = await tx.notification.findMany({
    where: {
      AND: [{ message: like(MARK) }, { OR: terms.map((term) => ({ message: like(term) })) }],
    },
    select: { id: true, message: true },
  });
  for (const { id, message } of notifications) {
    const at = message.indexOf(MARK);
    if (at < 0) continue;
    await tx.notification.update({
      where: { id },
      data: { message: message.slice(0, at) + redact(message.slice(at)) },
    });
  }

  const logs = await tx.auditLog.findMany({
    where: {
      OR: terms.map((term) => ({
        details: { path: ['reason'], string_contains: term, mode: 'insensitive' as const },
      })),
    },
    select: { id: true, details: true },
  });
  for (const { id, details } of logs) {
    const data = details as Prisma.JsonObject & { reason: string };
    await tx.auditLog.update({
      where: { id },
      data: { details: { ...data, reason: redact(data.reason) } },
    });
  }
}
