// Dados de exemplo para testar as telas. Roda só por comando explícito (`make seed-dev`).
import type { Prisma, PrismaClient, UserRole } from '@prisma/client';
import { createClient } from './client';
import { hashPasswordFromEnv } from './password';

const TEAMS = [
  { name: 'Produto', manager: 'Marina Gerente', members: ['Caio Colaborador', 'Lia Colaboradora'] },
  { name: 'Operações', manager: 'Otávio Gerente', members: ['Rui Colaborador'] },
];

const WITHOUT_TEAM = ['Sol Sem Equipe'];

const RESOURCES: Prisma.ResourceCreateInput[] = [
  { name: 'Sala Aurora', category: 'room', location: '2º andar', capacity: 8 },
  { name: 'Cabine Foco', category: 'room', location: '1º andar', capacity: 1 },
  { name: 'Estação 01', category: 'workstation', location: '1º andar' },
  { name: 'Carro da equipe', category: 'vehicle', plate: 'ABC1D23', model: 'Hatch', capacity: 5 },
  { name: 'Projetor', category: 'equipment', quantity: 3, bookingMode: 'hourly', maxHours: 8 },
  { name: 'Notebook reserva', category: 'equipment', quantity: 5, bookingMode: 'daily' },
];

/** `Marina Gerente` → `marina.gerente@falqon.test`. */
function emailOf(name: string): string {
  const slug = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, '.');
  return `${slug}@falqon.test`;
}

export async function seedDev(prisma: PrismaClient, env: NodeJS.ProcessEnv): Promise<void> {
  if (env.NODE_ENV === 'production') {
    throw new Error('O seed de desenvolvimento não roda em produção (NODE_ENV=production).');
  }
  const admin = await prisma.user.findFirst({ where: { role: 'admin' } });
  if (!admin) {
    throw new Error('Rode o seed principal antes: não há administrador.');
  }
  const passwordHash = await hashPasswordFromEnv(env, 'SEED_DEV_PASSWORD');

  const upsertUser = (name: string, role: UserRole, teamId: string | null = null) =>
    prisma.user.upsert({
      where: { email: emailOf(name) },
      update: {},
      create: { name, email: emailOf(name), role, teamId, passwordHash },
    });

  for (const { name, manager, members } of TEAMS) {
    const team =
      (await prisma.team.findFirst({ where: { name } })) ??
      (await prisma.team.create({ data: { name, createdById: admin.id } }));
    const { id: userId } = await upsertUser(manager, 'manager');
    await prisma.teamManager.upsert({
      where: { teamId_userId: { teamId: team.id, userId } },
      update: {},
      create: { teamId: team.id, userId },
    });
    for (const member of members) {
      await upsertUser(member, 'collaborator', team.id);
    }
  }

  for (const name of WITHOUT_TEAM) {
    await upsertUser(name, 'collaborator');
  }

  for (const resource of RESOURCES) {
    if (!(await prisma.resource.findFirst({ where: { name: resource.name } }))) {
      await prisma.resource.create({ data: resource });
    }
  }
}

async function main(): Promise<void> {
  const prisma = createClient();
  try {
    await seedDev(prisma, process.env);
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
