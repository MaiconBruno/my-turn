import { startApp, type TestApp } from '../helpers/app';
import { seedCalendar } from '../helpers/calendar';

/** RNF13: volume de referência. RNF12: consultas em até 1 segundo. */
const USERS = 500;
const RESOURCES = 200;
const DAYS = 10; // 1.000 reservas por dia: 200 recursos x 5 horários, durante 10 dias
const LIMIT_MS = 1000;

describe('desempenho das consultas principais', () => {
  let app: TestApp;
  const ids = {} as Record<'ada' | 'marina' | 'caio' | 'resource', string>;
  let client: Awaited<ReturnType<TestApp['signIn']>>;

  beforeAll(async () => {
    app = await startApp();
    const { prisma } = app.db;
    await seedCalendar(app);
    ids.ada = (await app.user('Ada', 'admin')).id;
    ids.marina = (await app.user('Marina', 'manager')).id;
    const team = await prisma.team.create({ data: { name: 'Produto', createdById: ids.marina } });
    ids.caio = (await app.user('Caio', 'collaborator', team.id)).id;
    const base = await prisma.user.findUniqueOrThrow({ where: { id: ids.caio } });
    await prisma.user.createMany({
      data: Array.from({ length: USERS - 3 }, (_, i) => ({
        name: `Pessoa ${i}`,
        email: `pessoa.${i}@falqon.test`,
        role: 'collaborator' as const,
        teamId: team.id,
        passwordHash: base.passwordHash,
      })),
    });
    await prisma.resource.createMany({
      data: Array.from({ length: RESOURCES }, (_, i) => ({
        name: `Sala ${i}`,
        category: 'room' as const,
        bookingMode: 'hourly' as const,
        maxHours: 3,
        capacity: 4,
        location: '1º andar',
      })),
    });
    ids.resource = (await prisma.resource.findFirstOrThrow({ orderBy: { name: 'asc' } })).id;

    // Um recurso, um dia, cinco horários seguidos: não se sobrepõem na restrição de exclusão.
    await prisma.$executeRawUnsafe(`
      CREATE TABLE perf_seed AS
      SELECT gen_random_uuid() AS id, r.id AS resource_id, r.name AS resource_name,
             r.category AS category, u.id AS owner_id, u.name AS owner_name, u.team_id AS team_id,
             date_trunc('day', now()) + (d || ' day')::interval + ((10 + s) || ' hour')::interval AS start_at,
             date_trunc('day', now()) + (d || ' day')::interval + ((11 + s) || ' hour')::interval AS end_at
      FROM (SELECT id, name, category, row_number() OVER (ORDER BY id) AS rn FROM resources) r
      CROSS JOIN generate_series(1, ${DAYS}) d
      CROSS JOIN generate_series(0, 4) s
      JOIN (SELECT id, name, team_id, row_number() OVER (ORDER BY id) AS un FROM users) u
        ON u.un = 1 + ((r.rn * 7 + d * 3 + s) % ${USERS})`);
    await prisma.$executeRawUnsafe(`
      INSERT INTO reservations (id, resource_id, owner_id, created_by, start_at, end_at)
      SELECT id, resource_id, owner_id, owner_id, start_at, end_at FROM perf_seed`);
    await prisma.$executeRawUnsafe(`
      INSERT INTO reservation_status_control
        (reservation_id, resource_id, period_start, period_end, status, occupies_slot, is_exclusive, command_id)
      SELECT id, resource_id, start_at, end_at, 'confirmed', true, true, 'perf-' || id FROM perf_seed`);
    await prisma.$executeRawUnsafe(`
      INSERT INTO reservation_agenda_view
        (reservation_id, resource_id, resource_name, category, start_at, end_at, status, owner_id,
         owner_name, team_id)
      SELECT id, resource_id, resource_name, category, start_at, end_at, 'confirmed', owner_id,
             owner_name, team_id FROM perf_seed`);
    await prisma.$executeRawUnsafe('ANALYZE');
    client = await app.signIn('caio@falqon.test');
  }, 120000);

  afterAll(async () => {
    await app.close();
  });

  async function timed(name: string, run: () => Promise<{ status: number }>) {
    await run(); // aquece o plano e a conexão
    const started = performance.now();
    const response = await run();
    const elapsed = performance.now() - started;
    expect({ name, status: response.status }).toEqual({ name, status: 200 });
    expect({ name, ok: elapsed < LIMIT_MS, elapsed: Math.round(elapsed) }).toEqual({
      name,
      ok: true,
      elapsed: expect.any(Number) as unknown,
    });
  }

  it('RNF13: o volume de referência foi montado', async () => {
    expect(await app.db.prisma.user.count()).toBe(USERS);
    expect(await app.db.prisma.resource.count()).toBe(RESOURCES);
    expect(await app.db.prisma.reservation.count()).toBe(RESOURCES * DAYS * 5);
  });

  it('RNF12: lista de recursos responde em até 1 segundo', async () => {
    await timed('lista de recursos', () => client.get('/resources'));
  });

  it('RNF12: agenda de um recurso na semana responde em até 1 segundo', async () => {
    const from = new Date().toISOString().slice(0, 10);
    const to = new Date(Date.now() + 8 * 86400000).toISOString().slice(0, 10);
    await timed('agenda do recurso', () =>
      client.get(`/resources/${ids.resource}/agenda?from=${from}&to=${to}`),
    );
  });

  it('RNF12: ocupação de um recurso no dia responde em até 1 segundo', async () => {
    const date = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
    await timed('ocupação do dia', () =>
      client.get(`/resources/${ids.resource}/occupancy?date=${date}`),
    );
  });

  it('RNF12: minhas reservas respondem em até 1 segundo', async () => {
    await timed('minhas reservas', () => client.get('/reservations/mine'));
  });

  it('RNF12: reservas da equipe respondem em até 1 segundo', async () => {
    const marina = await app.signIn('marina@falqon.test');
    await timed('reservas da equipe', () => marina.get('/reservations/team'));
  });
});
