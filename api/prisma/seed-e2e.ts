// Usuários só do E2E (ADR 0009), criados a cada execução; nunca roda na subida da API.
import type { PrismaClient } from '@prisma/client';
import { createClient } from './client';
import { hashPasswordFromEnv, requireEnv } from './password';

export async function seedE2e(prisma: PrismaClient, env: NodeJS.ProcessEnv): Promise<void> {
  if (env.NODE_ENV === 'production') {
    throw new Error('O seed do E2E não roda em produção (NODE_ENV=production).');
  }
  const passwordHash = await hashPasswordFromEnv(env, 'E2E_PASSWORD');
  const create = (email: string, name: string, role: 'collaborator' | 'admin') =>
    prisma.user.create({
      data: { name, email, passwordHash, role, mustChangePassword: true },
    });
  for (const email of requireEnv(env, 'E2E_EMAILS').split(',')) {
    await create(email, 'Pessoa do E2E', 'collaborator');
  }
  for (const email of env.E2E_ADMIN_EMAILS?.split(',') ?? []) {
    await create(email, 'Admin do E2E', 'admin');
  }
}

async function main(): Promise<void> {
  const prisma = createClient();
  try {
    await seedE2e(prisma, process.env);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  void main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
