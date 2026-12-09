// Exibe e-mail e senha de uma conta de teste já cadastrada pelo seed (só desenvolvimento).
// Uso: `make get-account TESTING=manager`. Não cria conta e não altera nada.
import type { PrismaClient } from '@prisma/client';
import { createClient } from './client';
import { requireEnv } from './password';
import { TEST_ACCOUNTS, TEST_ROLES, type TestRole } from './test-accounts';

export interface TestAccountCredentials {
  role: TestRole;
  email: string;
  password: string;
  /** Verdadeiro enquanto a senha exibida ainda é a provisória do seed. */
  mustChangePassword: boolean;
}

export function parseTestingRole(argv: string[]): TestRole {
  const index = argv.indexOf('--testing');
  const role = index === -1 ? undefined : argv[index + 1];
  if (!role || !(TEST_ROLES as readonly string[]).includes(role)) {
    throw new Error(`Uso: get-account --testing <${TEST_ROLES.join('|')}>`);
  }
  return role as TestRole;
}

export async function getTestAccount(
  prisma: PrismaClient,
  env: NodeJS.ProcessEnv,
  role: TestRole,
): Promise<TestAccountCredentials> {
  if (env.NODE_ENV === 'production') {
    throw new Error('As contas de teste não existem em produção (NODE_ENV=production).');
  }
  if (role === 'admin') {
    // O admin do seed principal, pelo e-mail do ambiente: a senha exibida é a dele.
    const admin = await prisma.user.findUnique({
      where: { email: requireEnv(env, 'SEED_ADMIN_EMAIL') },
    });
    if (!admin || admin.role !== 'admin') {
      throw new Error('Não há administrador cadastrado. Rode make seed antes.');
    }
    return {
      role,
      email: admin.email,
      password: requireEnv(env, 'SEED_ADMIN_PASSWORD'),
      mustChangePassword: admin.mustChangePassword,
    };
  }
  const user = await prisma.user.findUnique({ where: { email: TEST_ACCOUNTS[role].email } });
  if (!user || user.role !== role) {
    throw new Error('Conta de teste não cadastrada. Rode make seed-dev antes.');
  }
  return {
    role,
    email: user.email,
    password: requireEnv(env, 'SEED_DEV_PASSWORD'),
    mustChangePassword: user.mustChangePassword,
  };
}

async function main(): Promise<void> {
  const role = parseTestingRole(process.argv.slice(2));
  const prisma = createClient();
  try {
    const account = await getTestAccount(prisma, process.env, role);
    console.log(`Conta de teste (${account.role})`);
    console.log(`  login: ${account.email}`);
    console.log(`  senha: ${account.password}`);
    if (account.mustChangePassword) {
      console.log('  Troca de senha obrigatória no primeiro acesso.');
    } else {
      console.log('  Atenção: a senha já foi trocada; a exibida pode não valer mais.');
    }
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
