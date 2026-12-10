import { compare } from 'bcrypt';
import { getTestAccount, parseTestingRole } from '../../prisma/get-account';
import { seed } from '../../prisma/seed';
import { seedE2e } from '../../prisma/seed-e2e';
import { seedDev } from '../../prisma/seed-dev';
import { TEST_ACCOUNTS } from '../../prisma/test-accounts';
import { createTestDatabase, type TestDatabase } from '../helpers/database';

const env = {
  SEED_ADMIN_EMAIL: 'admin@falqon.test',
  // Espaços nas pontas de propósito: a senha é gravada como foi informada.
  SEED_ADMIN_PASSWORD: ` Teste-${Date.now()} `,
  SEED_DEV_PASSWORD: `Dev-${Date.now()}`,
};

// Sem espaços nas pontas: `get-account` lê as senhas como o `.env` as entrega, já aparadas.
const accountEnv = { ...env, SEED_ADMIN_PASSWORD: env.SEED_ADMIN_PASSWORD.trim() };

describe('seed', () => {
  let db: TestDatabase;

  beforeAll(async () => {
    db = await createTestDatabase();
  });

  afterAll(async () => {
    await db.drop();
  });

  it('ADR 0009: o seed de desenvolvimento exige o administrador', async () => {
    await expect(seedDev(db.prisma, env)).rejects.toThrow('não há administrador');
  });

  it('RNF23: recusa criar o admin sem credencial no ambiente', async () => {
    await expect(seed(db.prisma, {})).rejects.toThrow('SEED_ADMIN_EMAIL');
    await expect(seed(db.prisma, { SEED_ADMIN_EMAIL: env.SEED_ADMIN_EMAIL })).rejects.toThrow(
      'SEED_ADMIN_PASSWORD',
    );
    await expect(db.prisma.user.count()).resolves.toBe(0);
  });

  it('RF46, RF47: cria o primeiro admin com troca de senha obrigatória e só o hash', async () => {
    await seed(db.prisma, env);

    const admin = await db.prisma.user.findUniqueOrThrow({
      where: { email: env.SEED_ADMIN_EMAIL },
    });
    expect(admin).toMatchObject({ role: 'admin', mustChangePassword: true });
    expect(admin.passwordHash).not.toBe(env.SEED_ADMIN_PASSWORD);
    await expect(compare(env.SEED_ADMIN_PASSWORD, admin.passwordHash)).resolves.toBe(true);
  });

  it('RF20: cria funcionamento de segunda a sexta e as regras por categoria', async () => {
    const hours = await db.prisma.businessHours.findMany({ orderBy: { weekday: 'asc' } });
    const rules = await db.prisma.categoryRules.findMany();

    expect(hours.map((day) => day.weekday)).toEqual([1, 2, 3, 4, 5]);
    expect(hours[0]?.opensAt.toISOString()).toContain('T08:00:00');
    expect(hours[0]?.closesAt.toISOString()).toContain('T18:00:00');
    expect(rules).toEqual(
      expect.arrayContaining([
        { category: 'room', maxAdvanceDays: 30, maxActiveReservations: 5 },
        { category: 'workstation', maxAdvanceDays: 14, maxActiveReservations: 3 },
        { category: 'equipment', maxAdvanceDays: 30, maxActiveReservations: 5 },
        { category: 'vehicle', maxAdvanceDays: 90, maxActiveReservations: 1 },
      ]),
    );
    expect(rules).toHaveLength(4);
  });

  it('RF46: rodar de novo não duplica nem desfaz o que o admin mudou', async () => {
    await db.prisma.businessHours.delete({ where: { weekday: 5 } });
    await db.prisma.categoryRules.update({
      where: { category: 'room' },
      data: { maxAdvanceDays: 10 },
    });

    // Sem credenciais: já existe admin, então elas não são lidas.
    await seed(db.prisma, {});

    await expect(db.prisma.user.count({ where: { role: 'admin' } })).resolves.toBe(1);
    await expect(db.prisma.businessHours.count()).resolves.toBe(4);
    await expect(
      db.prisma.categoryRules.findUniqueOrThrow({ where: { category: 'room' } }),
    ).resolves.toMatchObject({ maxAdvanceDays: 10 });
  });

  it('RF20: fechar todos os dias continua valendo depois de reiniciar', async () => {
    await db.prisma.businessHours.deleteMany();

    await seed(db.prisma, env);

    await expect(db.prisma.businessHours.count()).resolves.toBe(0);
  });

  it('ADR 0009: o seed de desenvolvimento recusa rodar em produção', async () => {
    await expect(seedDev(db.prisma, { ...env, NODE_ENV: 'production' })).rejects.toThrow(
      'produção',
    );
    await expect(db.prisma.user.count()).resolves.toBe(1);
  });

  it('RF46: get-account recusa conta de teste que o seed-dev ainda não criou', async () => {
    await expect(getTestAccount(db.prisma, accountEnv, 'manager')).rejects.toThrow(
      'Conta de teste não cadastrada',
    );
    await expect(getTestAccount(db.prisma, accountEnv, 'collaborator')).rejects.toThrow(
      'make seed-dev',
    );
  });

  it('ADR 0009: o seed de desenvolvimento cria exemplos sem duplicar na segunda vez', async () => {
    const totals = async () => [
      await db.prisma.user.count(),
      await db.prisma.team.count(),
      await db.prisma.teamManager.count(),
      await db.prisma.resource.count(),
    ];

    await seedDev(db.prisma, env);
    const first = await totals();
    await seedDev(db.prisma, env);

    // 12 recursos: a mesa compartilhada entrou para conferir o mapa (FE-18, RF87).
    expect(first).toEqual([8, 2, 2, 12]);
    await expect(totals()).resolves.toEqual(first);
  });

  it.each([
    ['admin', 'admin'],
    ['manager', 'manager'],
    ['collaborator', 'collaborator'],
  ])('RF46: get-account lê o papel %s da linha de comando', (arg, role) => {
    expect(parseTestingRole(['--testing', arg])).toBe(role);
  });

  it.each([[[]], [['--testing']], [['--testing', 'dono']], [['manager']]])(
    'RF46: get-account recusa a linha de comando %j',
    (argv) => {
      expect(() => parseTestingRole(argv)).toThrow('Uso: get-account --testing <');
    },
  );

  it('RF46: get-account mostra login e senha das contas, sem criar nem alterar nada', async () => {
    const totals = async () => [
      await db.prisma.user.count(),
      await db.prisma.team.count(),
      await db.prisma.resource.count(),
    ];
    const before = await totals();

    await expect(getTestAccount(db.prisma, accountEnv, 'admin')).resolves.toEqual({
      role: 'admin',
      email: env.SEED_ADMIN_EMAIL,
      password: accountEnv.SEED_ADMIN_PASSWORD,
      mustChangePassword: true,
    });
    for (const role of ['manager', 'collaborator'] as const) {
      await expect(getTestAccount(db.prisma, accountEnv, role)).resolves.toEqual({
        role,
        email: TEST_ACCOUNTS[role].email,
        password: env.SEED_DEV_PASSWORD,
        mustChangePassword: false,
      });
    }

    await expect(totals()).resolves.toEqual(before);
  });

  it('ADR 0009: get-account recusa rodar em produção, para qualquer papel', async () => {
    for (const role of ['admin', 'manager', 'collaborator'] as const) {
      await expect(
        getTestAccount(db.prisma, { ...accountEnv, NODE_ENV: 'production' }, role),
      ).rejects.toThrow('produção');
    }
  });

  it('RF46: get-account recusa o admin que não é o do seed', async () => {
    await expect(
      getTestAccount(db.prisma, { ...accountEnv, SEED_ADMIN_EMAIL: 'outro@falqon.test' }, 'admin'),
    ).rejects.toThrow('Não há administrador');
    await expect(
      getTestAccount(
        db.prisma,
        { ...accountEnv, SEED_ADMIN_EMAIL: TEST_ACCOUNTS.manager.email },
        'admin',
      ),
    ).rejects.toThrow('Não há administrador');
  });

  it('RF46: get-account recusa conta cujo papel mudou e variável de ambiente ausente', async () => {
    const email = TEST_ACCOUNTS.collaborator.email;
    await db.prisma.user.update({ where: { email }, data: { role: 'manager' } });
    try {
      await expect(getTestAccount(db.prisma, accountEnv, 'collaborator')).rejects.toThrow(
        'Conta de teste não cadastrada',
      );
    } finally {
      await db.prisma.user.update({ where: { email }, data: { role: 'collaborator' } });
    }

    await expect(
      getTestAccount(db.prisma, { ...accountEnv, SEED_DEV_PASSWORD: ' ' }, 'manager'),
    ).rejects.toThrow('SEED_DEV_PASSWORD');
    await expect(
      getTestAccount(db.prisma, { ...accountEnv, SEED_ADMIN_PASSWORD: '' }, 'admin'),
    ).rejects.toThrow('SEED_ADMIN_PASSWORD');
    await expect(getTestAccount(db.prisma, { SEED_DEV_PASSWORD: 'x' }, 'admin')).rejects.toThrow(
      'SEED_ADMIN_EMAIL',
    );
  });

  it('ADR 0009: o seed do E2E recusa rodar em produção', async () => {
    const before = await db.prisma.user.count();

    await expect(
      seedE2e(db.prisma, {
        NODE_ENV: 'production',
        E2E_EMAILS: 'p@e2e.test',
        E2E_PASSWORD: env.SEED_DEV_PASSWORD,
      }),
    ).rejects.toThrow('produção');
    await expect(db.prisma.user.count()).resolves.toBe(before);
  });

  it('ADR 0014: o seed do E2E recusa o banco que não é o do `make test-e2e`', async () => {
    const before = await db.prisma.user.count();

    await expect(
      seedE2e(db.prisma, { E2E_EMAILS: 'p@e2e.test', E2E_PASSWORD: env.SEED_DEV_PASSWORD }),
    ).rejects.toThrow('make test-e2e');
    await expect(db.prisma.user.count()).resolves.toBe(before);
  });

  it('ADR 0009, RF07: o seed do E2E cria os usuários pedidos e não cria outro admin', async () => {
    const admins = () => db.prisma.user.findMany({ where: { role: 'admin' } });
    const before = await admins();

    await seedE2e(db.prisma, {
      E2E_STACK: '1',
      E2E_ADMIN_EMAIL: 'admin@e2e.test',
      E2E_EMAILS: 'a@e2e.test,b@e2e.test',
      E2E_PASSWORD: env.SEED_DEV_PASSWORD,
    });

    await expect(
      db.prisma.user.count({
        where: { email: { endsWith: '@e2e.test' }, mustChangePassword: true },
      }),
    ).resolves.toBe(2);
    await expect(admins()).resolves.toMatchObject([
      { id: before[0]?.id, email: 'admin@e2e.test', mustChangePassword: false },
    ]);
    expect(before).toHaveLength(1);
  });
});
