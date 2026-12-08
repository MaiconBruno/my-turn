// Um banco descartável por suíte, no mesmo servidor do DATABASE_URL, com as migrações reais.
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '@prisma/client';
import { Client } from 'pg';
import { createClient } from '../../prisma/client';

export interface TestDatabase {
  url: string;
  prisma: PrismaClient;
  drop: () => Promise<void>;
}

async function runOnServer(serverUrl: string, sql: string): Promise<void> {
  const client = new Client({ connectionString: serverUrl });
  await client.connect();
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}

export function runPrisma(url: string, ...args: string[]): string {
  return execFileSync('npx', ['prisma', ...args], {
    env: { ...process.env, DATABASE_URL: url },
    encoding: 'utf8',
  });
}

export async function createTestDatabase(): Promise<TestDatabase> {
  const serverUrl = process.env.DATABASE_URL;
  if (!serverUrl) {
    throw new Error('DATABASE_URL não definida: os testes de integração precisam do Postgres.');
  }
  const name = `falqon_test_${randomUUID().replaceAll('-', '')}`;
  await runOnServer(serverUrl, `CREATE DATABASE ${name}`);

  const url = new URL(serverUrl);
  url.pathname = `/${name}`;
  runPrisma(url.toString(), 'migrate', 'deploy');
  const prisma = createClient(url.toString());

  return {
    url: url.toString(),
    prisma,
    drop: async () => {
      await prisma.$disconnect();
      await runOnServer(serverUrl, `DROP DATABASE ${name} WITH (FORCE)`);
    },
  };
}
