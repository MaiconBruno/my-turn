// Dados de exemplo para testar as telas. Roda só por comando explícito (`make seed-dev`).
import type { Prisma, PrismaClient, UserRole } from '@prisma/client';
import { createClient } from './client';
import { hashPasswordFromEnv } from './password';
import { TEST_ACCOUNTS } from './test-accounts';

interface Person {
  name: string;
  email?: string;
}

const TEAMS: { name: string; manager: Person; members: Person[] }[] = [
  {
    name: 'Produto',
    manager: TEST_ACCOUNTS.manager,
    members: [{ name: 'Caio Henrique Souza' }, TEST_ACCOUNTS.collaborator],
  },
  {
    name: 'Operações',
    manager: { name: 'Mariana Albuquerque' },
    members: [{ name: 'Rui Carvalho' }, { name: 'Beatriz Nogueira' }],
  },
];

const WITHOUT_TEAM: Person[] = [{ name: 'Sofia Nascimento' }];

const RESOURCES: Prisma.ResourceCreateInput[] = [
  {
    name: 'Mesa do Salão Principal',
    category: 'room',
    location: 'Térreo',
    capacity: 12,
    layout: 'meeting',
    description: 'Espaço de trabalho compartilhado',
  },
  {
    name: 'Sala de Reunião Ipê',
    category: 'room',
    location: '2º andar',
    capacity: 8,
    layout: 'meeting',
    description: 'Reuniões com TV e videoconferência',
  },
  {
    name: 'Cabine de Foco Jacarandá',
    category: 'room',
    location: '1º andar',
    capacity: 1,
    description: 'Cabine para chamadas e concentração',
  },
  {
    // RF87: mesa compartilhada, várias reservas no mesmo horário até o total de lugares.
    name: 'Mesa Compartilhada Ala Leste',
    category: 'workstation',
    location: '2º andar',
    capacity: 6,
    layout: 'shared_table',
    occupancyMode: 'shared_seats',
    description: 'Mesa comprida com seis lugares',
  },
  {
    name: 'Estação 01 Ala Norte',
    category: 'workstation',
    location: '1º andar',
    description: 'Estação com monitor duplo e cadeira ergonômica',
  },
  {
    name: 'Estação 02 Ala Sul',
    category: 'workstation',
    location: '3º andar',
    description: 'Estação com monitor duplo e cadeira ergonômica',
  },
  // Placas simuladas (formato Mercosul, sem correspondência com veículos reais).
  {
    name: 'Fiat Argo',
    category: 'vehicle',
    plate: 'FLQ1A01',
    model: 'Argo 1.0 Drive',
    capacity: 5,
    description: 'Carro compacto para visitas e entregas urbanas',
  },
  {
    name: 'Chevrolet Onix',
    category: 'vehicle',
    plate: 'FLQ2B02',
    model: 'Onix 1.0 LT',
    capacity: 5,
    description: 'Carro para deslocamentos entre unidades',
  },
  {
    name: 'Toyota Corolla',
    category: 'vehicle',
    plate: 'FLQ3C03',
    model: 'Corolla XEi 2.0',
    capacity: 5,
    description: 'Carro para viagens longas e reuniões externas',
  },
  {
    name: 'Projetor multimídia',
    category: 'equipment',
    quantity: 3,
    bookingMode: 'hourly',
    maxHours: 8,
    description: 'Projetor HDMI com cabo e controle remoto',
  },
  {
    name: 'Câmera de videoconferência',
    category: 'equipment',
    quantity: 2,
    bookingMode: 'hourly',
    maxHours: 4,
    description: 'Câmera USB com microfone para reuniões remotas',
  },
  {
    name: 'Notebook de empréstimo',
    category: 'equipment',
    quantity: 5,
    bookingMode: 'daily',
    description: 'Notebook para uso no dia, com carregador',
  },
];

/** `Mariana Albuquerque` → `mariana.albuquerque@falqon.test`. */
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

  const upsertUser = (person: Person, role: UserRole, teamId: string | null = null) => {
    const email = person.email ?? emailOf(person.name);
    return prisma.user.upsert({
      where: { email },
      update: {},
      create: { name: person.name, email, role, teamId, passwordHash },
    });
  };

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

  for (const person of WITHOUT_TEAM) {
    await upsertUser(person, 'collaborator');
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
