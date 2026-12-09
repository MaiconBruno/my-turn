import '../helpers/env-limits';
import { reserve, startApp, statusOf, workday, type TestApp } from '../helpers/app';

type Client = Awaited<ReturnType<TestApp['signIn']>>;
type Body = Record<string, unknown>;

const code = (response: { body: unknown }) => (response.body as Body).code;
const idOf = (response: { body: unknown }) => (response.body as { id: string }).id;
const MISSING = '00000000-0000-4000-8000-000000000000';
const WEEK = [1, 2, 3, 4, 5].map((weekday) => ({ weekday, opensAt: '08:00', closesAt: '18:00' }));

describe('painel: recursos, configurações, pendências e auditoria', () => {
  let app: TestApp;
  let admin: Client;
  let ownerId: string;
  let guestId: string;

  beforeAll(async () => {
    app = await startApp();
    await app.user('Ada Admin', 'admin');
    ownerId = (await app.user('Dona')).id;
    guestId = (await app.user('Convidada')).id;
    admin = await app.signIn('ada.admin@falqon.test');
  });

  afterAll(async () => {
    await app.close();
  });

  const create = async (body: object) => idOf(await admin.post('/resources', body).expect(201));
  const book = (
    resourceId: string,
    day: number,
    extra: { status?: 'pending'; participants?: string[]; quantity?: number; owner?: string } = {},
    from = '09:00',
    to = '10:00',
  ) =>
    reserve(app, {
      resourceId,
      ownerId: extra.owner ?? ownerId,
      startAt: workday(day, from),
      endAt: workday(day, to),
      ...extra,
    });

  it('UC10, RF15–RF17: cadastra por categoria e recusa campo de outra', async () => {
    const equipment = await admin
      .post('/resources', { name: 'Projetor', category: 'equipment', quantity: 2 })
      .expect(201);
    expect(equipment.body).toMatchObject({ bookingMode: 'hourly', maxHours: 8 });
    const vehicle = await admin
      .post('/resources', {
        name: 'Carro',
        category: 'vehicle',
        plate: 'ABC1D23',
        model: 'Hatch',
        capacity: 5,
      })
      .expect(201);
    expect(vehicle.body).toMatchObject({ bookingMode: 'daily', maxHours: null });

    expect(
      code(await admin.post('/resources', { name: 'X', category: 'workstation', capacity: 2 })),
    ).toBe('INVALID_CATEGORY_FIELDS');
    expect((await admin.get('/resources?category=vehicle').expect(200)).body).toHaveLength(1);
    expect(code(await admin.get(`/resources/${MISSING}/deactivate-preview`))).toBe(
      'RESOURCE_NOT_FOUND',
    );
  });

  it('RF87, ADR 0016: cadastra mesa compartilhada, deriva o tipo da sala e recusa o que não combina', async () => {
    const table = await admin
      .post('/resources', {
        name: 'Mesa coletiva',
        category: 'workstation',
        location: '1',
        layout: 'shared_table',
        capacity: 4,
      })
      .expect(201);
    expect(table.body).toMatchObject({
      layout: 'shared_table',
      occupancyMode: 'shared_seats',
      capacity: 4,
    });
    const meeting = await admin
      .post('/resources', { name: 'Sala R', category: 'room', location: '2', capacity: 6 })
      .expect(201);
    expect(meeting.body).toMatchObject({ layout: 'meeting', occupancyMode: 'exclusive' });
    const solo = await admin
      .post('/resources', { name: 'Cabine', category: 'room', location: '2', capacity: 1 })
      .expect(201);
    expect(solo.body).toMatchObject({ layout: 'single', occupancyMode: 'exclusive' });

    const invalid = { name: 'Mesa', category: 'workstation', location: '1' };
    expect(
      code(await admin.post('/resources', { ...invalid, layout: 'shared_table', capacity: 1 })),
    ).toBe('INVALID_CATEGORY_FIELDS');
    expect(code(await admin.post('/resources', { ...invalid, layout: 'shared_table' }))).toBe(
      'INVALID_CATEGORY_FIELDS',
    );
    expect(code(await admin.post('/resources', { ...invalid, layout: 'meeting' }))).toBe(
      'INVALID_CATEGORY_FIELDS',
    );
    expect(
      code(
        await admin.post('/resources', {
          name: 'Sala',
          category: 'room',
          location: '2',
          capacity: 4,
          layout: 'shared_table',
        }),
      ),
    ).toBe('INVALID_CATEGORY_FIELDS');
  });

  it('RF87, RF69: a mesa não troca de tipo, e menos lugares cancela só o excedente', async () => {
    const fields = { name: 'Mesa D', location: '1', capacity: 3 };
    const tableId = await create({ ...fields, category: 'workstation', layout: 'shared_table' });
    const third = await app.user('Terceira');
    const first = await book(tableId, 6);
    const second = await book(tableId, 6, { owner: guestId });
    const last = await book(tableId, 6, { owner: third.id });
    const apart = await book(tableId, 6, {}, '14:00', '15:00');

    expect(code(await admin.patch(`/resources/${tableId}`, { ...fields, layout: 'single' }))).toBe(
      'INVALID_CATEGORY_FIELDS',
    );
    // Mesa compartilhada precisa de ao menos 2 lugares.
    expect(code(await admin.patch(`/resources/${tableId}`, { ...fields, capacity: 1 }))).toBe(
      'INVALID_CATEGORY_FIELDS',
    );
    const smaller = { ...fields, capacity: 2 };
    expect((await admin.post(`/resources/${tableId}/update-preview`, smaller)).body).toHaveLength(
      1,
    );
    expect(code(await admin.patch(`/resources/${tableId}`, smaller))).toBe(
      'IMPACT_CONFIRMATION_REQUIRED',
    );
    await admin.patch(`/resources/${tableId}`, { ...smaller, confirmImpact: true }).expect(200);

    await expect(statusOf(app, first.id)).resolves.toBe('confirmed');
    await expect(statusOf(app, second.id)).resolves.toBe('confirmed');
    await expect(statusOf(app, last.id)).resolves.toBe('canceled');
    await expect(statusOf(app, apart.id)).resolves.toBe('confirmed');
  });

  it('RF69: edição que invalida reservas pede confirmação', async () => {
    const fields = { name: 'Sala B', location: '2', capacity: 4 };
    const roomId = await create({ ...fields, category: 'room' });
    const reservation = await book(roomId, 3, { participants: [guestId] }, '11:00', '12:00');
    const smaller = { ...fields, name: 'Sala Beta', capacity: 2 };
    await admin.patch(`/resources/${roomId}`, { ...fields, description: 'nova' }).expect(200);

    // RF32: o dono e um participante cabem em 2 lugares; reduzir não afeta.
    expect((await admin.post(`/resources/${roomId}/update-preview`, smaller)).body).toEqual([]);
    const extra = await app.user('Extra');
    await app.db.prisma.reservationParticipant.create({
      data: { reservationId: reservation.id, userId: extra.id },
    });
    expect((await admin.post(`/resources/${roomId}/update-preview`, smaller)).body).toHaveLength(1);
    expect(code(await admin.patch(`/resources/${roomId}`, smaller).expect(422))).toBe(
      'IMPACT_CONFIRMATION_REQUIRED',
    );
    await admin.patch(`/resources/${roomId}`, { ...smaller, confirmImpact: true }).expect(200);

    await expect(statusOf(app, reservation.id)).resolves.toBe('canceled');
  });

  it('RF69: menos unidades cancela só o excedente, preservando quem pediu antes', async () => {
    const equipmentId = await create({ name: 'Notebook', category: 'equipment', quantity: 3 });
    const first = await book(equipmentId, 5, { quantity: 2 });
    const second = await book(equipmentId, 5, { quantity: 1, owner: guestId }, '09:30', '10:30');
    const apart = await book(equipmentId, 5, { quantity: 2 }, '14:00', '15:00');

    await admin
      .patch(`/resources/${equipmentId}`, { name: 'Notebook', quantity: 2, confirmImpact: true })
      .expect(200);

    await expect(statusOf(app, first.id)).resolves.toBe('confirmed');
    await expect(statusOf(app, second.id)).resolves.toBe('canceled');
    await expect(statusOf(app, apart.id)).resolves.toBe('confirmed');

    await admin
      .patch(`/resources/${equipmentId}`, {
        name: 'Notebook',
        quantity: 2,
        bookingMode: 'daily',
        confirmImpact: true,
      })
      .expect(200);
    await expect(statusOf(app, first.id)).resolves.toBe('canceled');
  });

  it('UC11, UC30, RF18, RF70: inativa cancelando as futuras e reativa avisando', async () => {
    const stationId = await create({ name: 'Estação 1', category: 'workstation', location: '1' });
    const reservation = await book(stationId, 6);

    expect((await admin.get(`/resources/${stationId}/deactivate-preview`)).body).toHaveLength(1);
    await admin.post(`/resources/${stationId}/deactivate`).expect(200);
    await expect(statusOf(app, reservation.id)).resolves.toBe('canceled');
    expect(code(await admin.post(`/resources/${stationId}/deactivate`))).toBe(
      'RESOURCE_ALREADY_INACTIVE',
    );

    await admin.post(`/resources/${stationId}/reactivate`).expect(204);
    expect(code(await admin.post(`/resources/${stationId}/reactivate`))).toBe(
      'RESOURCE_ALREADY_ACTIVE',
    );
    await expect(
      app.db.prisma.notification.count({
        where: { userId: ownerId, type: 'resource_reactivated' },
      }),
    ).resolves.toBe(1);
    await expect(statusOf(app, reservation.id)).resolves.toBe('canceled');
  });

  it('UC12, RF20, RF71: muda o expediente só confirmando o que fica de fora', async () => {
    await admin.put('/settings/business-hours', { days: WEEK }).expect(200);
    const stationId = await create({ name: 'Estação 2', category: 'workstation', location: '1' });
    const early = await book(stationId, 7, {}, '08:00', '09:00');
    const noon = await book(stationId, 7, {}, '12:00', '13:00');
    const later = WEEK.map((day) => ({ ...day, opensAt: '10:00' }));

    const preview = await admin
      .post('/settings/business-hours/preview', { days: later })
      .expect(200);
    expect((preview.body as { reservationId: string }[]).map((i) => i.reservationId)).toContain(
      early.id,
    );
    expect(code(await admin.put('/settings/business-hours', { days: later }))).toBe(
      'IMPACT_CONFIRMATION_REQUIRED',
    );
    await admin.put('/settings/business-hours', { days: later, confirmImpact: true }).expect(200);
    await expect(statusOf(app, early.id)).resolves.toBe('canceled');
    await expect(statusOf(app, noon.id)).resolves.toBe('confirmed');

    const inverted = [{ weekday: 1, opensAt: '18:00', closesAt: '08:00' }];
    expect(code(await admin.put('/settings/business-hours', { days: inverted }))).toBe(
      'INVALID_BUSINESS_HOURS',
    );
    expect(code(await admin.put('/settings/business-hours', { days: [WEEK[0], WEEK[0]] }))).toBe(
      'VALIDATION_ERROR',
    );

    const rules = [{ category: 'room', maxAdvanceDays: 10, maxActiveReservations: 2 }];
    await admin.put('/settings/category-rules', { rules }).expect(204);
    await admin.put('/settings/category-rules', { rules }).expect(204);
    expect((await admin.get('/settings').expect(200)).body).toMatchObject({
      categoryRules: rules,
      businessHours: later,
    });
  });

  it('UC16, UC29, RF62, RF84: aprova e recusa reservas pendentes, uma vez só', async () => {
    const roomId = await create({ name: 'Sala C', category: 'room', location: '3', capacity: 6 });
    const yes = await book(roomId, 8, { status: 'pending' });
    const no = await book(roomId, 9, { status: 'pending' });
    const late = await reserve(app, {
      resourceId: roomId,
      ownerId,
      status: 'pending',
      startAt: new Date(Date.now() + 30 * 60_000),
      endAt: new Date(Date.now() + 90 * 60_000),
    });

    const list = await admin.get('/pending?type=reservations').expect(200);
    expect(list.body).toMatchObject({ transfers: [], managerRequests: [] });
    expect((list.body as { reservations: unknown[] }).reservations).toContainEqual(
      expect.objectContaining({ id: yes.id, teamName: null }),
    );

    const [a, b] = await Promise.all([
      admin.post(`/reservations/${yes.id}/approve`),
      admin.post(`/reservations/${yes.id}/approve`),
    ]);
    expect([a.status, b.status].sort()).toEqual([204, 409]);
    await admin.post(`/reservations/${no.id}/refuse`, { reason: 'Sala em obra' }).expect(204);
    await expect(statusOf(app, yes.id)).resolves.toBe('confirmed');
    await expect(statusOf(app, no.id)).resolves.toBe('refused');
    expect(code(await admin.post(`/reservations/${late.id}/approve`))).toBe(
      'APPROVAL_DEADLINE_PASSED',
    );
    await admin.post(`/reservations/${late.id}/refuse`, {}).expect(204);
    expect(code(await admin.post(`/reservations/${MISSING}/approve`))).toBe(
      'RESERVATION_NOT_FOUND',
    );
  });

  it('UC08, UC26, RF55: decide transferências e passagens de equipe', async () => {
    const boss = await app.user('Chefe', 'manager');
    const heir = await app.user('Herdeira', 'manager');
    const team = async (name: string, managers = [boss.id]) =>
      idOf(await admin.post('/teams', { name, managerIds: managers }).expect(201));
    const [from, to] = [await team('De'), await team('Para')];
    const member = await app.user('Movida', 'collaborator', from);
    const transfer = (userId: string) =>
      app.db.prisma.teamTransfer.create({
        data: { userId, fromTeamId: from, toTeamId: to, requestedById: boss.id },
      });
    const request = (teamId: string, type: 'join' | 'handover') =>
      app.db.prisma.teamManagerRequest.create({
        data: { teamId, type, fromManagerId: boss.id, toManagerId: heir.id },
      });

    const first = await transfer(member.id);
    const handover = await request(from, 'handover');
    const listed = await admin.get('/pending').expect(200);
    expect(listed.body).toMatchObject({
      transfers: [expect.objectContaining({ userName: 'Movida', toTeamName: 'Para' })],
      managerRequests: [expect.objectContaining({ type: 'handover', teamName: 'De' })],
    });

    await admin.post(`/team-transfers/${first.id}/accept`).expect(204);
    await expect(
      app.db.prisma.user.findUnique({ where: { id: member.id } }),
    ).resolves.toMatchObject({ teamId: to });
    expect(code(await admin.post(`/team-transfers/${first.id}/refuse`, {}))).toBe(
      'TRANSFER_ALREADY_DECIDED',
    );
    const second = await transfer(member.id);
    await admin.post(`/team-transfers/${second.id}/refuse`, { reason: 'Agora não' }).expect(204);
    expect(code(await admin.post(`/team-transfers/${MISSING}/accept`))).toBe('TRANSFER_NOT_FOUND');

    await admin.post(`/team-manager-requests/${handover.id}/accept`).expect(204);
    await expect(app.db.prisma.teamManager.findMany({ where: { teamId: from } })).resolves.toEqual([
      expect.objectContaining({ userId: heir.id }),
    ]);
    expect(code(await admin.post(`/team-manager-requests/${handover.id}/accept`))).toBe(
      'MANAGER_REQUEST_ALREADY_DECIDED',
    );
    await team('Terceira', [heir.id]);
    await team('Quarta', [heir.id]);
    const over = await request(to, 'join');
    expect(code(await admin.post(`/team-manager-requests/${over.id}/accept`))).toBe(
      'MANAGER_TEAM_LIMIT',
    );
    await admin.post(`/team-manager-requests/${over.id}/refuse`, {}).expect(204);
    const demoted = await request(to, 'join');
    await app.db.prisma.user.update({ where: { id: heir.id }, data: { role: 'collaborator' } });
    expect(code(await admin.post(`/team-manager-requests/${demoted.id}/accept`))).toBe(
      'NOT_A_MANAGER',
    );
    expect(code(await admin.post(`/team-manager-requests/${MISSING}/accept`))).toBe(
      'MANAGER_REQUEST_NOT_FOUND',
    );
  });

  it('UC23, RF45: lista a auditoria com filtro por tipo e área', async () => {
    const response = await admin.get('/audit?type=refusal&area=settings').expect(200);

    const { items, total } = response.body as {
      items: { type: string; area: string; actorName: string }[];
      total: number;
    };
    expect(total).toBeGreaterThan(0);
    expect(items.every((i) => i.type === 'refusal' && i.area === 'settings')).toBe(true);
    expect(items[0]?.actorName).toBe('Ada Admin');
    expect((await admin.get('/audit?page=999').expect(200)).body).toMatchObject({ items: [] });
  });
});
