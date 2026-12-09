import type { TransactionClient } from '../../../common/prisma/prisma.service';

const sorted = (ids: string[]) => [...new Set(ids)].sort();

/** Primeira trava de reserva: os recursos, em ordem de id (ADR 0003). */
export async function lockResources(tx: TransactionClient, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  await tx.$queryRaw`SELECT id FROM resources WHERE id = ANY(${sorted(ids)}::uuid[]) ORDER BY id FOR UPDATE`;
}

/** Depois dos recursos: as pessoas, com trava consultiva por id, em ordem crescente. */
export async function lockPeople(tx: TransactionClient, ids: string[]): Promise<void> {
  for (const id of sorted(ids)) {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${id}, 0))`;
  }
}

/**
 * Quem muda papel, bloqueio, gerentes ou membros pega esta trava antes de qualquer leitura. É uma
 * só, para as regras que contam pessoas (RF55, RF79) valerem com pedidos simultâneos e sem
 * deadlock.
 */
export async function lockMembership(tx: TransactionClient): Promise<void> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended('membership', 0))`;
}

/**
 * Para o comando de reserva que depende de quem gerencia quem (UC16): em modo compartilhado, não
 * disputa com outras reservas, mas espera a mudança de equipe em andamento. Vem antes dos recursos.
 */
export async function lockMembershipShared(tx: TransactionClient): Promise<void> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock_shared(hashtextextended('membership', 0))`;
}
