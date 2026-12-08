import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

/** Cliente dos scripts de seed, que rodam fora do Nest. */
export function createClient(connectionString = process.env.DATABASE_URL): PrismaClient {
  if (!connectionString) {
    throw new Error('DATABASE_URL não definida.');
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}
