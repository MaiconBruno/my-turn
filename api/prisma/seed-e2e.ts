// Usuários só do E2E (ADR 0009 e 0014), criados a cada execução; nunca roda na subida da API.
import type { PrismaClient } from '@prisma/client';
import { createClient } from './client';
import { hashPasswordFromEnv, requireEnv } from './password';

export async function seedE2e(prisma: PrismaClient, env: NodeJS.ProcessEnv): Promise<void> {
  if (env.NODE_ENV === 'production') {
    throw new Error('O seed do E2E não roda em produção (NODE_ENV=production).');
  }
  // A conta do administrador é reescrita: só no banco descartável do `make test-e2e`.
  if (env.E2E_STACK !== '1') {
    throw new Error('O seed do E2E só roda no ambiente do `make test-e2e`.');
  }
  const passwordHash = await hashPasswordFromEnv(env, 'E2E_PASSWORD');
  for (const email of requireEnv(env, 'E2E_EMAILS').split(',')) {
    await prisma.user.create({
      data: {
        name: 'Pessoa do E2E',
        email,
        passwordHash,
        role: 'collaborator',
        mustChangePassword: true,
      },
    });
  }
  if (env.E2E_ADMIN_EMAIL) {
    // RF07: o administrador é um só. O E2E usa o do seed principal, sem criar outro.
    const admin = await prisma.user.findFirstOrThrow({ where: { role: 'admin' } });
    await prisma.user.update({
      where: { id: admin.id },
      data: { email: env.E2E_ADMIN_EMAIL, passwordHash, mustChangePassword: false },
    });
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
