import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

/** Cliente dos scripts de seed, que rodam fora do Nest. */
export function createClient(connectionString = process.env.DATABASE_URL): PrismaClient {
  if (!connectionString) {
    throw new Error('DATABASE_URL não definida.');
  }
  // A sessão fica em UTC: o adaptador grava os instantes errados em outro fuso (RNF19).
  const adapter = new PrismaPg({ connectionString, options: '-c timezone=UTC' });
  return new PrismaClient({ adapter });
}
