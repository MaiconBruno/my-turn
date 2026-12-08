// Dados iniciais. Roda a cada subida da API, sem efeito colateral (docs/modelagem.md, seção 6).
import type { PrismaClient, ResourceCategory } from '@prisma/client';
import { createClient } from './client';
import { hashPasswordFromEnv, requireEnv } from './password';

const CATEGORY_RULES: Record<
  ResourceCategory,
  { maxAdvanceDays: number; maxActiveReservations: number }
> = {
  room: { maxAdvanceDays: 30, maxActiveReservations: 5 },
  workstation: { maxAdvanceDays: 14, maxActiveReservations: 3 },
  equipment: { maxAdvanceDays: 30, maxActiveReservations: 5 },
  vehicle: { maxAdvanceDays: 90, maxActiveReservations: 1 },
};

/** Segunda a sexta (0 = domingo). */
const BUSINESS_WEEKDAYS = [1, 2, 3, 4, 5];

/** Coluna `time`: o Prisma usa só a parte de hora, em hora local de Brasília. */
function timeOfDay(value: string): Date {
  return new Date(`1970-01-01T${value}:00Z`);
}

/**
 * Primeira inicialização: o admin e o horário padrão entram juntos, numa transação só. Depois
 * disso o horário é do admin, inclusive com todos os dias fechados (tabela vazia).
 */
async function seedFirstRun(prisma: PrismaClient, env: NodeJS.ProcessEnv): Promise<void> {
  if (await prisma.user.findFirst({ where: { role: 'admin' } })) {
    return;
  }
  const admin = {
    name: env.SEED_ADMIN_NAME?.trim() || 'Administrador',
    email: requireEnv(env, 'SEED_ADMIN_EMAIL'),
    passwordHash: await hashPasswordFromEnv(env, 'SEED_ADMIN_PASSWORD'),
    role: 'admin' as const,
    mustChangePassword: true,
  };
  await prisma.$transaction([
    prisma.user.create({ data: admin }),
    prisma.businessHours.createMany({
      data: BUSINESS_WEEKDAYS.map((weekday) => ({
        weekday,
        opensAt: timeOfDay('08:00'),
        closesAt: timeOfDay('18:00'),
      })),
      skipDuplicates: true,
    }),
  ]);
}

async function seedCategoryRules(prisma: PrismaClient): Promise<void> {
  await prisma.categoryRules.createMany({
    data: Object.entries(CATEGORY_RULES).map(([category, rules]) => ({
      category: category as ResourceCategory,
      ...rules,
    })),
    skipDuplicates: true,
  });
}

export async function seed(prisma: PrismaClient, env: NodeJS.ProcessEnv): Promise<void> {
  await seedFirstRun(prisma, env);
  await seedCategoryRules(prisma);
}

async function main(): Promise<void> {
  const prisma = createClient();
  try {
    await seed(prisma, process.env);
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
