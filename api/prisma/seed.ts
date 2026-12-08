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

async function seedFirstAdmin(prisma: PrismaClient, env: NodeJS.ProcessEnv): Promise<void> {
  if (await prisma.user.findFirst({ where: { role: 'admin' } })) {
    return;
  }
  await prisma.user.create({
    data: {
      name: env.SEED_ADMIN_NAME?.trim() || 'Administrador',
      email: requireEnv(env, 'SEED_ADMIN_EMAIL'),
      passwordHash: await hashPasswordFromEnv(env, 'SEED_ADMIN_PASSWORD'),
      role: 'admin',
      mustChangePassword: true,
    },
  });
}

async function seedBusinessHours(prisma: PrismaClient): Promise<void> {
  // Só com a tabela vazia: dia sem linha é dia fechado pelo admin, não dado faltando.
  if ((await prisma.businessHours.count()) > 0) {
    return;
  }
  await prisma.businessHours.createMany({
    data: BUSINESS_WEEKDAYS.map((weekday) => ({
      weekday,
      opensAt: timeOfDay('08:00'),
      closesAt: timeOfDay('18:00'),
    })),
    skipDuplicates: true,
  });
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
  await seedFirstAdmin(prisma, env);
  await seedBusinessHours(prisma);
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
