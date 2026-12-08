import { randomUUID } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import type { ResourceCategory } from '@prisma/client';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import type { EnvironmentVariables } from '../../src/config/env.validation';
import { createTestDatabase, runPrisma, type TestDatabase } from '../helpers/database';

describe('esquema do banco', () => {
  let db: TestDatabase;
  let userId: string;
  let teamId: string;

  beforeAll(async () => {
    db = await createTestDatabase();
    const user = await db.prisma.user.create({
      data: { name: 'Ana', email: 'ana@falqon.test', passwordHash: 'x', role: 'manager' },
    });
    userId = user.id;
    const team = await db.prisma.team.create({ data: { name: 'A', createdById: userId } });
    teamId = team.id;
  });

  afterAll(async () => {
    await db.drop();
  });

  async function createResource(category: ResourceCategory = 'room'): Promise<string> {
    const resource = await db.prisma.resource.create({ data: { name: 'R', category } });
    return resource.id;
  }

  async function occupy(
    resourceId: string,
    from: string,
    to: string,
    options: { occupiesSlot?: boolean; isExclusive?: boolean; commandId?: string } = {},
  ): Promise<void> {
    const startAt = new Date(`2027-03-01T${from}:00Z`);
    const endAt = new Date(`2027-03-01T${to}:00Z`);
    await db.prisma.reservation.create({
      data: {
        resourceId,
        ownerId: userId,
        createdById: userId,
        startAt,
        endAt,
        statusControl: {
          create: {
            resourceId,
            periodStart: startAt,
            periodEnd: endAt,
            status: 'confirmed',
            occupiesSlot: options.occupiesSlot ?? true,
            isExclusive: options.isExclusive ?? true,
            commandId: options.commandId ?? randomUUID(),
          },
        },
      },
    });
  }

  it('o schema.prisma e as migrações descrevem o mesmo banco', () => {
    const diff = runPrisma(
      db.url,
      'migrate',
      'diff',
      '--from-config-datasource',
      '--to-schema',
      'prisma/schema.prisma',
      '--script',
    );

    expect(diff).toContain('This is an empty migration');
  });

  it('RNF06: o banco recusa período sobreposto no mesmo recurso individual', async () => {
    const resourceId = await createResource();
    await occupy(resourceId, '10:00', '11:00');

    await expect(occupy(resourceId, '10:30', '11:30')).rejects.toThrow('reservation_no_overlap');
  });

  it('RF29: aceita começar quando a outra termina e ignora o que não ocupa o horário', async () => {
    const resourceId = await createResource();
    await occupy(resourceId, '10:00', '11:00');

    await expect(occupy(resourceId, '11:00', '12:00')).resolves.toBeUndefined();
    await expect(
      occupy(resourceId, '10:00', '11:00', { occupiesSlot: false }),
    ).resolves.toBeUndefined();
  });

  it('RF27: equipamento aceita períodos sobrepostos, controlados por quantidade', async () => {
    const resourceId = await createResource('equipment');
    await occupy(resourceId, '10:00', '11:00', { isExclusive: false });

    await expect(
      occupy(resourceId, '10:00', '11:00', { isExclusive: false }),
    ).resolves.toBeUndefined();
  });

  it('RNF07: o mesmo command_id não grava duas vezes', async () => {
    const commandId = randomUUID();
    await occupy(await createResource(), '10:00', '11:00', { commandId });

    await expect(
      occupy(await createResource(), '10:00', '11:00', { commandId }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });

  it('RF65: o e-mail é único sem diferenciar maiúsculas', async () => {
    await expect(
      db.prisma.user.create({
        data: { name: 'B', email: 'ANA@falqon.test', passwordHash: 'x', role: 'collaborator' },
      }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });

  it('RF64: só um convite ativo por e-mail', async () => {
    const invite = () =>
      db.prisma.invitation.create({
        data: {
          email: 'novo@falqon.test',
          role: 'collaborator',
          invitedById: userId,
          tokenHash: randomUUID(),
          expiresAt: new Date('2027-01-01T00:00:00Z'),
        },
      });
    const first = await invite();

    await expect(invite()).rejects.toMatchObject({ code: 'P2002' });
    await db.prisma.invitation.update({
      where: { id: first.id },
      data: { canceledAt: new Date() },
    });
    await expect(invite()).resolves.toBeDefined();
  });

  it('RF68: só uma transferência pendente por colaborador', async () => {
    const transfer = (status: 'pending' | 'refused') =>
      db.prisma.teamTransfer.create({
        data: { userId, fromTeamId: teamId, toTeamId: teamId, requestedById: userId, status },
      });
    await transfer('refused');
    await transfer('pending');

    await expect(transfer('pending')).rejects.toMatchObject({ code: 'P2002' });
  });

  it('só um pedido pendente por equipe e gerente de destino', async () => {
    const request = () =>
      db.prisma.teamManagerRequest.create({
        data: { teamId, fromManagerId: userId, toManagerId: userId, type: 'join' },
      });
    await request();

    await expect(request()).rejects.toMatchObject({ code: 'P2002' });
  });

  it('RNF11: o banco recusa apagar registro referenciado', async () => {
    await expect(db.prisma.user.delete({ where: { id: userId } })).rejects.toMatchObject({
      code: 'P2003',
    });
  });

  it('RNF06: a transação desfaz tudo quando algo falha', async () => {
    const config = new ConfigService<EnvironmentVariables, true>({ DATABASE_URL: db.url });
    const service = new PrismaService(config);

    await expect(
      service.transaction(async (tx) => {
        await tx.team.create({ data: { name: 'Desfeita', createdById: userId } });
        throw new Error('falha');
      }),
    ).rejects.toThrow('falha');
    await expect(service.team.count({ where: { name: 'Desfeita' } })).resolves.toBe(0);
    await service.$disconnect();
  });
});
