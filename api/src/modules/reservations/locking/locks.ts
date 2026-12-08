import type { TransactionClient } from '../../../common/prisma/prisma.service';

const sorted = (ids: string[]) => [...new Set(ids)].sort();

/** Primeira trava de qualquer comando: os recursos, em ordem de id (ADR 0003). */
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

/** Serializa quem mexe em gerentes e membros, para a equipe nunca ficar sem gerente (RF79). */
export async function lockTeams(tx: TransactionClient, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  await tx.$queryRaw`SELECT id FROM teams WHERE id = ANY(${sorted(ids)}::uuid[]) ORDER BY id FOR UPDATE`;
}
