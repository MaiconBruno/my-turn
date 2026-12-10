import { randomUUID } from 'node:crypto';
import { AutoCancelJob } from '../../src/modules/jobs/auto-cancel.job';
import { reserve, startApp, type TestApp, workday } from '../helpers/app';
import { seedCalendar } from '../helpers/calendar';

type Client = Awaited<ReturnType<TestApp['signIn']>>;
interface Response {
  status: number;
  body: unknown;
}

const MISSING = '00000000-0000-4000-8000-000000000000';
const code = (response: Response) => (response.body as { code?: string }).code;
const idOf = (response: Response) => (response.body as { id: string }).id;

describe('reservas', () => {
  let app: TestApp;
  const who = {} as Record<'ada' | 'marina' | 'caio' | 'lia' | 'bia' | 'rui', Client>;
  const ids = {} as Record<
    'ada' | 'marina' | 'caio' | 'lia' | 'bia' | 'rui' | 'produto' | 'operacoes',
    string
  >;
  const rooms = {} as Record<
    'big' | 'small' | 'desk' | 'desk2' | 'car' | 'kit' | 'off' | 'table',
    string
  >;

  const slot = (day: number, from: string, to: string) => ({
    startAt: workday(day, from).toISOString(),
    endAt: workday(day, to).toISOString(),
  });
  const dayOf = (day: number) => workday(day, '12:00').toISOString().slice(0, 10);
  const book = (client: Client, resourceId: string, rest: object) =>
    client.post('/reservations', { commandId: randomUUID(), resourceId, ...rest });
  const resource = async (data: object) =>
    (await app.db.prisma.resource.create({ data: data as never })).id;
  const reset = async () => {
    await app.db.prisma.reservationStatusControl.updateMany({
      data: { status: 'canceled', occupiesSlot: false },
    });
    await app.db.prisma.reservationAgendaView.updateMany({ data: { status: 'canceled' } });
  };

  beforeAll(async () => {
    app = await startApp();
    await seedCalendar(app);
    ids.ada = (await app.user('Ada', 'admin')).id;
    ids.marina = (await app.user('Marina', 'manager')).id;
    who.marina = await app.signIn('marina@falqon.test');
    ids.produto = idOf(await who.marina.post('/teams', { name: 'Produto' }).expect(201));
    ids.operacoes = (
      await app.db.prisma.team.create({ data: { name: 'Operacoes', createdById: ids.marina } })
    ).id;
    ids.caio = (await app.user('Caio', 'collaborator', ids.produto)).id;
    ids.lia = (await app.user('Lia', 'collaborator', ids.produto)).id;
    ids.bia = (await app.user('Bia', 'collaborator', ids.produto)).id;
    ids.rui = (await app.user('Rui', 'collaborator', ids.operacoes)).id;
    for (const name of ['ada', 'caio', 'lia', 'bia', 'rui'] as const) {
      who[name] = await app.signIn(`${name}@falqon.test`);
    }
    const room = { category: 'room', bookingMode: 'hourly', maxHours: 3, location: '1º' };
    rooms.big = await resource({ ...room, name: 'Sala Grande', capacity: 3 });
    rooms.small = await resource({ ...room, name: 'Cabine', capacity: 1 });
    rooms.off = await resource({ ...room, name: 'Fechada', capacity: 1, isActive: false });
    const desk = { category: 'workstation', bookingMode: 'hourly', maxHours: 8, location: '2º' };
    rooms.desk = await resource({ ...desk, name: 'Mesa 1' });
    rooms.desk2 = await resource({ ...desk, name: 'Mesa 2' });
    // RF87: mesa compartilhada cadastrada pela API, com 3 lugares.
    rooms.table = idOf(
      await who.ada
        .post('/resources', {
          name: 'Mesa coletiva',
          category: 'workstation',
          location: '2º',
          layout: 'shared_table',
          capacity: 3,
        })
        .expect(201),
    );
    rooms.car = await resource({
      category: 'vehicle',
      name: 'Carro',
      bookingMode: 'daily',
      plate: 'ABC1D23',
      model: 'Hatch',
      capacity: 5,
    });
    rooms.kit = await resource({
      category: 'equipment',
      name: 'Notebook',
      bookingMode: 'hourly',
      maxHours: 8,
      quantity: 3,
    });
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(reset);

  it('RF21 e RF19: todos consultam os recursos, mas o inativo só o admin vê', async () => {
    const names = async (client: Client) =>
      ((await client.get('/resources').expect(200)).body as { name: string }[]).map(
        (item) => item.name,
      );
    expect(await names(who.caio)).not.toContain('Fechada');
    expect(await names(who.ada)).toContain('Fechada');
    await who.caio.get(`/resources/${rooms.small}`).expect(200);
    await who.ada.get(`/resources/${rooms.off}`).expect(200);
    expect(code(await who.caio.get(`/resources/${rooms.off}`))).toBe('RESOURCE_NOT_FOUND');
    await who.caio.post('/resources', { name: 'X', category: 'workstation' }).expect(403);
  });

  it('UC14: cria confirmada o que não exige aprovação e repete o mesmo command_id', async () => {
    const commandId = randomUUID();
    const body = { commandId, resourceId: rooms.small, ...slot(2, '09:00', '10:00') };
    const first = await who.caio.post('/reservations', body).expect(201);
    expect(first.body).toMatchObject({ status: 'confirmed', version: 1 });
    // RNF07: nada novo é criado.
    const again = await who.caio.post('/reservations', body).expect(201);
    expect(idOf(again)).toBe(idOf(first));
    expect(code(await who.lia.post('/reservations', body))).toBe('VALIDATION_ERROR');
  });

  it('RF28 e RF84: sala coletiva nasce pendente e avisa o gerente; sem equipe, o admin', async () => {
    const created = await book(who.caio, rooms.big, {
      ...slot(2, '09:00', '10:00'),
      participantIds: [ids.lia, ids.caio],
    }).expect(201);
    expect(created.body).toMatchObject({ status: 'pending' });
    const warned = async (userId: string, type: 'approval_requested' | 'participant_added') =>
      app.db.prisma.notification.count({ where: { userId, type } });
    expect(await warned(ids.marina, 'approval_requested')).toBe(1);
    expect(await warned(ids.lia, 'participant_added')).toBe(1);
    await book(who.rui, rooms.big, slot(2, '11:00', '12:00')).expect(201);
    expect(await warned(ids.ada, 'approval_requested')).toBe(1);
    // RF30: gerente já nasce aprovado.
    const byManager = await book(who.marina, rooms.big, slot(2, '13:00', '14:00')).expect(201);
    expect(byManager.body).toMatchObject({ status: 'confirmed' });
  });

  it('RF24 e RF59: em nome de outro e participantes só dentro do alcance', async () => {
    const period = slot(3, '09:00', '10:00');
    await book(who.marina, rooms.small, { ...period, ownerId: ids.caio }).expect(201);
    expect(code(await book(who.caio, rooms.desk, { ...period, ownerId: ids.lia }))).toBe(
      'FORBIDDEN_SCOPE',
    );
    expect(code(await book(who.marina, rooms.desk, { ...period, ownerId: ids.rui }))).toBe(
      'FORBIDDEN_SCOPE',
    );
    expect(code(await book(who.lia, rooms.big, { ...period, participantIds: [ids.rui] }))).toBe(
      'PARTICIPANT_OUT_OF_SCOPE',
    );
  });

  it('RF25: recusa cada regra violada com o código do catálogo', async () => {
    const period = slot(2, '09:00', '10:00');
    expect(code(await book(who.caio, MISSING, period))).toBe('RESOURCE_NOT_FOUND');
    expect(code(await book(who.caio, rooms.off, period))).toBe('RESOURCE_INACTIVE');
    expect(code(await book(who.caio, rooms.small, slot(2, '07:00', '08:00')))).toBe(
      'OUTSIDE_BUSINESS_HOURS',
    );
    const long = await book(who.caio, rooms.small, slot(2, '08:00', '13:00'));
    expect(code(long)).toBe('MAX_DURATION_EXCEEDED');
    expect((long.body as { message: string }).message).toContain('3 horas');
    expect(code(await book(who.caio, rooms.small, slot(40, '08:00', '09:00')))).toBe(
      'ADVANCE_LIMIT_EXCEEDED',
    );
    expect(
      code(
        await book(who.caio, rooms.big, {
          ...period,
          participantIds: [ids.lia, ids.bia, ids.marina],
        }),
      ),
    ).toMatch(/CAPACITY_EXCEEDED|PARTICIPANT_OUT_OF_SCOPE/);
    expect(code(await book(who.caio, rooms.desk, { ...period, participantIds: [ids.lia] }))).toBe(
      'PARTICIPANT_NOT_ALLOWED',
    );
  });

  it('RF25: limite de reservas ativas por categoria, menos para o admin', async () => {
    const days = { startDate: dayOf(2), endDate: dayOf(2) };
    const later = { startDate: dayOf(4), endDate: dayOf(4) };
    await book(who.caio, rooms.car, days).expect(201);
    expect(code(await book(who.caio, rooms.car, later))).toBe('ACTIVE_LIMIT_REACHED');
    await reset();
    await book(who.ada, rooms.car, days).expect(201);
    await book(who.ada, rooms.car, later).expect(201);
  });

  it('RF26, RF27 e RF33: horário ocupado, unidades e conflito de pessoa', async () => {
    const period = slot(2, '09:00', '11:00');
    await book(who.caio, rooms.desk, period).expect(201);
    expect(code(await book(who.lia, rooms.desk, period))).toBe('SLOT_UNAVAILABLE');
    expect(code(await book(who.caio, rooms.desk2, period))).toBe('PERSON_CONFLICT');
    expect(code(await book(who.lia, rooms.big, { ...period, participantIds: [ids.caio] }))).toBe(
      'PERSON_CONFLICT',
    );
    // Equipamento não conta para o conflito de pessoa, e soma unidades.
    await book(who.caio, rooms.kit, { ...period, quantity: 2 }).expect(201);
    expect(code(await book(who.lia, rooms.kit, { ...period, quantity: 2 }))).toBe(
      'NO_UNITS_AVAILABLE',
    );
    await book(who.lia, rooms.kit, period).expect(201);
  });

  it('RNF06: dois pedidos simultâneos na mesma estação, só um confirma', async () => {
    const period = slot(5, '09:00', '10:00');
    const results = await Promise.all([
      book(who.caio, rooms.desk, period),
      book(who.lia, rooms.desk, period),
    ]);
    expect(results.map((result) => result.status).sort()).toEqual([201, 409]);
  });

  it('RNF06: a mesma pessoa em dois recursos ao mesmo tempo, só um passa', async () => {
    const period = slot(5, '09:00', '10:00');
    const results = await Promise.all([
      book(who.caio, rooms.desk, period),
      book(who.caio, rooms.desk2, period),
    ]);
    expect(results.map((result) => result.status).sort()).toEqual([201, 409]);
  });

  it('RF27: pedidos simultâneos não passam das unidades do equipamento', async () => {
    const period = { ...slot(5, '09:00', '10:00'), quantity: 2 };
    const results = await Promise.all([
      book(who.caio, rooms.kit, period),
      book(who.lia, rooms.kit, period),
    ]);
    expect(results.map((result) => result.status).sort()).toEqual([201, 409]);
  });

  it('RF87: pedidos simultâneos não passam dos lugares da mesa compartilhada', async () => {
    const period = slot(5, '09:00', '10:00');
    const results = await Promise.all(
      [who.caio, who.lia, who.bia, who.rui].map((client) => book(client, rooms.table, period)),
    );

    expect(results.map((result) => result.status).sort()).toEqual([201, 201, 201, 409]);
    expect(code(results.find((result) => result.status === 409) as Response)).toBe(
      'NO_SEATS_AVAILABLE',
    );
    // Não exige aprovação: cada reserva ocupa um lugar só (RF28).
    expect(
      results
        .filter((result) => result.status === 201)
        .map((result) => (result.body as { status: string }).status),
    ).toEqual(['confirmed', 'confirmed', 'confirmed']);
  });

  it('RF87: a mesa lotada aceita outro horário, e o lugar cancelado volta a ficar livre', async () => {
    const period = slot(5, '09:00', '10:00');
    const held = await Promise.all(
      [who.caio, who.lia, who.bia].map((client) => book(client, rooms.table, period)),
    );
    expect(code(await book(who.rui, rooms.table, period))).toBe('NO_SEATS_AVAILABLE');
    await book(who.rui, rooms.table, slot(5, '10:00', '11:00')).expect(201);

    await who.caio.post(`/reservations/${idOf(held[0] as Response)}/cancel`).expect(204);
    await book(who.rui, rooms.table, period).expect(201);
  });

  it('RF26, RF87: a mesma pessoa não ocupa dois lugares, nem a mesa e outra estação, juntas', async () => {
    const period = slot(5, '09:00', '10:00');
    await book(who.caio, rooms.table, period).expect(201);

    expect(code(await book(who.caio, rooms.table, period))).toBe('PERSON_CONFLICT');
    expect(code(await book(who.caio, rooms.desk, period))).toBe('PERSON_CONFLICT');
    // Também no sentido contrário: quem já tem a estação não pega lugar na mesa.
    await book(who.lia, rooms.desk, period).expect(201);
    expect(code(await book(who.lia, rooms.table, period))).toBe('PERSON_CONFLICT');
  });

  it('RNF06, RF87: a mesma pessoa pedindo a mesa duas vezes ao mesmo tempo, só uma passa', async () => {
    const period = slot(5, '09:00', '10:00');
    const results = await Promise.all([
      book(who.caio, rooms.table, period),
      book(who.caio, rooms.table, period),
    ]);

    expect(results.map((result) => result.status).sort()).toEqual([201, 409]);
  });

  it('RNF07: o mesmo command_id enviado duas vezes juntas cria uma reserva só', async () => {
    const body = { commandId: randomUUID(), resourceId: rooms.desk, ...slot(6, '09:00', '10:00') };
    const results = await Promise.all([
      who.caio.post('/reservations', body),
      who.caio.post('/reservations', body),
    ]);
    expect(results.map((result) => result.status)).toEqual([201, 201]);
    expect(new Set(results.map(idOf)).size).toBe(1);
  });

  it('UC17 e RNF08: altera com a versão lida; duas alterações juntas, só uma passa', async () => {
    const id = idOf(await book(who.caio, rooms.desk, slot(2, '09:00', '10:00')).expect(201));
    const change = (from: string, to: string) =>
      who.caio.patch(`/reservations/${id}`, { version: 1, ...slot(2, from, to) });
    const results = await Promise.all([change('10:00', '11:00'), change('11:00', '12:00')]);
    expect(results.map((result) => result.status).sort()).toEqual([200, 409]);
    expect(code(await change('13:00', '14:00'))).toBe('VERSION_CONFLICT');
    // Só troca de recurso, mantendo o período.
    await who.caio
      .patch(`/reservations/${id}`, { version: 2, resourceId: rooms.desk2 })
      .expect(200);
    const view = await app.db.prisma.reservationAgendaView.findUniqueOrThrow({
      where: { reservationId: id },
    });
    expect(view.resourceName).toBe('Mesa 2');
    expect(
      code(await who.caio.patch(`/reservations/${id}`, { version: 3, resourceId: rooms.car })),
    ).toBe('APPROVAL_REQUIRED_TO_CHANGE');
    expect(
      code(await who.ada.patch(`/reservations/${id}`, { version: 3, resourceId: rooms.car })),
    ).toBe('VALIDATION_ERROR');
    expect(code(await who.lia.patch(`/reservations/${id}`, { version: 3 }))).toBe(
      'FORBIDDEN_SCOPE',
    );
    expect(
      code(await who.caio.patch(`/reservations/${id}`, { version: 3, resourceId: MISSING })),
    ).toBe('RESOURCE_NOT_FOUND');
    expect(
      code(await who.caio.patch(`/reservations/${id}`, { version: 3, resourceId: rooms.off })),
    ).toBe('RESOURCE_INACTIVE');
    expect(code(await who.caio.patch(`/reservations/${MISSING}`, { version: 1 }))).toBe(
      'RESERVATION_NOT_FOUND',
    );
  });

  it('RF36 e RF37: o gerente altera a sala aprovada e todos são avisados', async () => {
    const id = idOf(
      await book(who.caio, rooms.big, {
        ...slot(2, '09:00', '10:00'),
        participantIds: [ids.lia],
      }),
    );
    expect(code(await who.caio.patch(`/reservations/${id}`, { version: 1 }))).toBe(
      'APPROVAL_REQUIRED_TO_CHANGE',
    );
    const changed = await who.marina
      .patch(`/reservations/${id}`, { version: 1, participantIds: [ids.bia] })
      .expect(200);
    expect(changed.body).toMatchObject({ status: 'pending', version: 2 });
    const types = async (userId: string) =>
      (
        await app.db.prisma.notification.findMany({
          where: { userId, payload: { path: ['reservationId'], equals: id } },
        })
      ).map((item) => item.type);
    expect(await types(ids.caio)).toContain('reservation_changed');
    expect(await types(ids.lia)).toContain('participant_removed');
    expect(await types(ids.bia)).toContain('participant_added');
    // Mudar para recurso sem aprovação confirma o pedido.
    const moved = await who.ada
      .patch(`/reservations/${id}`, { version: 2, resourceId: rooms.desk, participantIds: [] })
      .expect(200);
    expect(moved.body).toMatchObject({ status: 'confirmed' });
  });

  it('UC18 e RF75: dono cancela até o início; gerente, também em andamento', async () => {
    const id = idOf(await book(who.caio, rooms.desk, slot(2, '09:00', '10:00')));
    expect(code(await who.lia.post(`/reservations/${id}/cancel`, {}))).toBe('FORBIDDEN_SCOPE');
    await who.caio.post(`/reservations/${id}/cancel`, {}).expect(204);
    expect(
      await app.db.prisma.reservationStatusControl.findUniqueOrThrow({
        where: { reservationId: id },
      }),
    ).toMatchObject({ status: 'canceled', occupiesSlot: false });
    expect(code(await who.caio.post(`/reservations/${id}/cancel`, {}))).toBe(
      'RESERVATION_ALREADY_DECIDED',
    );
    const hour = 3_600_000;
    const ongoing = await reserve(app, {
      resourceId: rooms.desk,
      ownerId: ids.caio,
      startAt: new Date(Date.now() - hour),
      endAt: new Date(Date.now() + hour),
    });
    const ongoingId = ongoing.id;
    expect(code(await who.caio.post(`/reservations/${ongoingId}/cancel`, {}))).toBe(
      'CANCEL_DEADLINE_PASSED',
    );
    expect(code(await who.caio.patch(`/reservations/${ongoingId}`, { version: 1 }))).toBe(
      'CHANGE_DEADLINE_PASSED',
    );
    await who.marina.post(`/reservations/${ongoingId}/cancel`, { reason: 'obra' }).expect(204);
    const warning = await app.db.prisma.notification.findFirstOrThrow({
      where: { userId: ids.caio, type: 'reservation_canceled' },
    });
    expect(warning.message).toContain('Motivo: obra');
  });

  it('UC15 e UC19: troca participantes e o participante sai', async () => {
    const id = idOf(await book(who.caio, rooms.big, slot(2, '09:00', '10:00')));
    const version = async () =>
      (
        await app.db.prisma.reservationStatusControl.findUniqueOrThrow({
          where: { reservationId: id },
        })
      ).version;
    const set = async (client: Client, participantIds: string[]) =>
      client.put(`/reservations/${id}/participants`, {
        participantIds,
        version: await version(),
      });
    expect((await set(who.caio, [ids.lia, ids.bia])).status).toBe(204);
    expect((await set(who.caio, [ids.lia, ids.bia])).status).toBe(204);
    // RNF08: quem leu a lista antiga não a troca.
    const stale = { participantIds: [], version: 1 };
    expect(code(await who.caio.put(`/reservations/${id}/participants`, stale))).toBe(
      'VERSION_CONFLICT',
    );
    expect(code(await set(who.lia, []))).toBe('FORBIDDEN_SCOPE');
    expect(code(await set(who.caio, [ids.rui]))).toBe('PARTICIPANT_OUT_OF_SCOPE');
    await who.bia.post(`/reservations/${id}/leave`, {}).expect(204);
    expect(code(await who.bia.post(`/reservations/${id}/leave`, {}))).toBe('NOT_A_PARTICIPANT');
    // Quem saiu pode voltar.
    expect((await set(who.caio, [ids.bia])).status).toBe(204);
    const view = await app.db.prisma.reservationAgendaView.findUniqueOrThrow({
      where: { reservationId: id },
    });
    expect(view.participantIds).toEqual([ids.bia]);
  });

  it('RF34 e RF74: na última hora ninguém sai nem muda participantes', async () => {
    const soon = await reserve(app, {
      resourceId: rooms.big,
      ownerId: ids.caio,
      startAt: new Date(Date.now() + 1_800_000),
      endAt: new Date(Date.now() + 3_600_000),
      participants: [ids.lia],
    });
    const id = soon.id;
    expect(code(await who.lia.post(`/reservations/${id}/leave`, {}))).toBe('LEAVE_DEADLINE_PASSED');
    expect(
      code(
        await who.caio.put(`/reservations/${id}/participants`, {
          participantIds: [],
          version: 1,
        }),
      ),
    ).toBe('CHANGE_DEADLINE_PASSED');
  });

  it('RF80: usuário bloqueado não faz ação de reserva', async () => {
    await app.db.prisma.user.update({ where: { id: ids.bia }, data: { isBlocked: true } });
    expect(code(await book(who.bia, rooms.desk, slot(2, '09:00', '10:00')))).toBe('USER_BLOCKED');
    expect(
      code(await book(who.marina, rooms.desk, { ...slot(2, '09:00', '10:00'), ownerId: ids.bia })),
    ).toBe('USER_BLOCKED');
    await app.db.prisma.user.update({ where: { id: ids.bia }, data: { isBlocked: false } });
  });

  it('RF22 e RF40: a agenda mostra só "ocupado" para quem não pode ver', async () => {
    const id = idOf(await book(who.caio, rooms.desk, slot(2, '09:00', '10:00')));
    const agenda = async (client: Client) =>
      (
        await client
          .get(`/resources/${rooms.desk}/agenda?from=${dayOf(1)}&to=${dayOf(3)}`)
          .expect(200)
      ).body as { entries: { reservation: { id: string } | null }[]; businessHours: unknown[] };
    expect((await agenda(who.caio)).entries[0]?.reservation?.id).toBe(id);
    expect((await agenda(who.marina)).entries[0]?.reservation?.id).toBe(id);
    expect((await agenda(who.rui)).entries).toEqual([
      expect.objectContaining({ reservation: null }),
    ]);
    expect((await agenda(who.rui)).businessHours).toHaveLength(5);
    expect(
      code(await who.rui.get(`/resources/${rooms.desk}/agenda?from=${dayOf(3)}&to=${dayOf(1)}`)),
    ).toBe('VALIDATION_ERROR');
    expect(
      code(await who.rui.get(`/resources/${rooms.off}/agenda?from=${dayOf(1)}&to=${dayOf(1)}`)),
    ).toBe('RESOURCE_NOT_FOUND');
  });

  it('RF86 e RF40: a ocupação do dia conta os lugares e esconde o nome de quem não pode ver', async () => {
    await book(who.caio, rooms.table, slot(2, '09:00', '10:00')).expect(201);
    await book(who.lia, rooms.table, slot(2, '09:00', '10:00')).expect(201);
    const url = `/resources/${rooms.table}/occupancy`;

    const seen = (await who.rui.get(`${url}?date=${dayOf(2)}`).expect(200)).body as object;
    expect(seen).toMatchObject({
      layout: 'shared_table',
      occupancyMode: 'shared_seats',
      total: 3,
      entries: [
        { seats: 1, mine: false, ownerName: null },
        { seats: 1, mine: false, ownerName: null },
      ],
    });
    expect((await who.caio.get(`${url}?date=${dayOf(2)}`)).body).toMatchObject({
      entries: expect.arrayContaining([
        expect.objectContaining({ mine: true, ownerName: 'Caio' }),
      ]) as unknown,
    });
    expect((await who.rui.get(`${url}?date=${dayOf(3)}`)).body).toMatchObject({ entries: [] });
    expect(code(await who.rui.get(`${url}?date=amanha`))).toBe('VALIDATION_ERROR');
    expect(code(await who.rui.get(`/resources/${rooms.off}/occupancy?date=${dayOf(2)}`))).toBe(
      'RESOURCE_NOT_FOUND',
    );
  });

  it('UC20 e UC21: minhas reservas, as da equipe e o detalhe', async () => {
    await app.db.prisma.reservationParticipant.deleteMany();
    await app.db.prisma.reservationStatusControl.deleteMany();
    await app.db.prisma.reservationAgendaView.deleteMany();
    await app.db.prisma.reservation.deleteMany();
    const id = idOf(
      await book(who.caio, rooms.big, {
        ...slot(2, '09:00', '10:00'),
        participantIds: [ids.lia],
      }),
    );
    const mine = (await who.lia.get('/reservations/mine').expect(200)).body as object[];
    expect(mine).toEqual([expect.objectContaining({ id, participating: true })]);
    expect((await who.lia.get('/reservations/mine?scope=past')).body).toEqual([]);
    const team = await who.marina.get(`/reservations/team?teamId=${ids.produto}`).expect(200);
    expect(team.body).toEqual([
      expect.objectContaining({ id, owner: { id: ids.caio, name: 'Caio' } }),
    ]);
    expect((await who.marina.get(`/reservations/team?teamId=${ids.operacoes}`)).body).toEqual([]);
    expect((await who.ada.get('/reservations/team').expect(200)).body).toHaveLength(1);
    await who.caio.get('/reservations/team').expect(403);
    await who.lia.get(`/reservations/${id}`).expect(200);
    await who.ada.get(`/reservations/${id}`).expect(200);
    expect(code(await who.rui.get(`/reservations/${id}`))).toBe('RESERVATION_NOT_FOUND');
  });

  it('RNF21: a busca de participantes devolve só nome e equipe, dentro do alcance', async () => {
    const search = async (client: Client, q = '') =>
      (await client.get(`/reservations/people?q=${q}`).expect(200)).body as object[];
    expect(await search(who.caio, 'li')).toEqual([
      { id: ids.lia, name: 'Lia', teamName: 'Produto' },
    ]);
    expect(await search(who.marina, 'rui')).toEqual([]);
    expect(await search(who.ada, 'rui')).toHaveLength(1);
    await app.db.prisma.user.update({ where: { id: ids.rui }, data: { teamId: null } });
    expect(await search(who.rui)).toEqual([]);
    await app.db.prisma.user.update({ where: { id: ids.rui }, data: { teamId: ids.operacoes } });
  });

  it('RF73: o pedido sem decisão na última hora é cancelado sozinho', async () => {
    const soon = await reserve(app, {
      resourceId: rooms.big,
      ownerId: ids.caio,
      startAt: new Date(Date.now() + 1_800_000),
      endAt: new Date(Date.now() + 3_600_000),
      status: 'pending',
    });
    const id = soon.id;
    const job = app.app.get(AutoCancelJob);
    const [first, second] = await Promise.all([job.run(), job.run()]);
    expect(first + second).toBe(1);
    expect(
      await app.db.prisma.reservationStatusControl.findUniqueOrThrow({
        where: { reservationId: id },
      }),
    ).toMatchObject({ status: 'canceled', statusReason: 'não aprovada a tempo' });
    expect(
      await app.db.prisma.auditLog.count({ where: { action: 'reservation_auto_canceled' } }),
    ).toBe(1);
    expect(await job.run()).toBe(0);
  });

  it('UC22: lê um aviso, todos, e confirma a mudança de equipe', async () => {
    await app.db.prisma.notification.deleteMany({ where: { userId: ids.rui } });
    const base = { userId: ids.rui, payload: {} };
    await app.db.prisma.notification.createMany({
      data: [
        { ...base, type: 'approval_decided', message: 'um' },
        { ...base, type: 'approval_decided', message: 'dois' },
        { ...base, type: 'team_changed', message: 'equipe', payload: { userId: ids.rui } },
      ],
    });
    const summary = async () =>
      (await who.rui.get('/notifications/summary').expect(200)).body as {
        unread: number;
        teamChange: { id: string } | null;
      };
    const list = (await who.rui.get('/notifications?limit=5').expect(200)).body as {
      id: string;
      type: string;
    }[];
    expect(list).toHaveLength(3);
    const one = list.find((item) => item.type === 'approval_decided')?.id ?? '';
    // O aviso é de outra pessoa: nada muda.
    await who.caio.post(`/notifications/${one}/read`, {}).expect(204);
    expect((await summary()).unread).toBe(3);
    await who.rui.post(`/notifications/${one}/read`, {}).expect(204);
    await who.rui.post('/notifications/read-all', {}).expect(204);
    const after = await summary();
    expect(after.unread).toBe(1);
    await who.rui.post(`/notifications/${after.teamChange?.id ?? ''}/read`, {}).expect(204);
    expect(await summary()).toEqual({ unread: 0, teamChange: null });
  });

  it('RF80 e RF81: bloqueado e anonimizado não entram nem aparecem na busca', async () => {
    await reset();
    const gone = { isBlocked: true };
    await app.db.prisma.user.update({ where: { id: ids.bia }, data: gone });
    const found = await who.caio.get('/reservations/people').expect(200);
    expect((found.body as { id: string }[]).map((one) => one.id)).not.toContain(ids.bia);
    const attempt = { ...slot(3, '09:00', '10:00'), participantIds: [ids.bia] };
    expect(code(await book(who.caio, rooms.big, attempt))).toBe('PARTICIPANT_UNAVAILABLE');
    const unknown = { ...slot(3, '09:00', '10:00'), participantIds: [MISSING] };
    expect(code(await book(who.ada, rooms.big, unknown))).toBe('PARTICIPANT_UNAVAILABLE');
    await app.db.prisma.user.update({ where: { id: ids.bia }, data: { isBlocked: false } });
  });

  it('RF85: reserva por dia começa amanhã, e data impossível é recusada', async () => {
    const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format();
    const today = { startDate: date, endDate: date };
    expect(code(await book(who.caio, rooms.car, today))).toBe('DAILY_STARTS_TOMORROW');
    const impossible = { startDate: '2030-02-30', endDate: '2030-02-30' };
    expect(code(await book(who.caio, rooms.car, impossible))).toBe('VALIDATION_ERROR');
  });

  it('UC17: recusa meio período e não cobra antecedência de data mantida', async () => {
    await reset();
    const period = slot(4, '09:00', '10:00');
    const id = idOf(await book(who.caio, rooms.desk, period));
    const half = { version: 1, endAt: period.endAt };
    expect(code(await who.caio.patch(`/reservations/${id}`, half))).toBe('VALIDATION_ERROR');
    const rules = { where: { category: 'workstation' as const } };
    const before = await app.db.prisma.categoryRules.findUniqueOrThrow(rules);
    await app.db.prisma.categoryRules.update({ ...rules, data: { maxAdvanceDays: 1 } });
    await who.caio.patch(`/reservations/${id}`, { version: 1, ...period }).expect(200);
    await app.db.prisma.categoryRules.update({
      ...rules,
      data: { maxAdvanceDays: before.maxAdvanceDays },
    });
  });

  it('RF40 e RF83: na troca de equipe, quem vê o nome acompanha o dono', async () => {
    await reset();
    const id = idOf(await book(who.caio, rooms.desk, slot(5, '09:00', '10:00')));
    const teamOf = async () =>
      (
        await app.db.prisma.reservationAgendaView.findUniqueOrThrow({
          where: { reservationId: id },
        })
      ).teamId;
    expect(await teamOf()).toBe(ids.produto);
    await who.ada
      .post(`/teams/${ids.operacoes}/members`, { userId: ids.caio })
      .expect((response) => {
        expect(response.status).toBeLessThan(300);
      });
    expect(await teamOf()).toBe(ids.operacoes);
    const detail = await who.marina.get(`/reservations/${id}`);
    expect(code(detail)).toBe('RESERVATION_NOT_FOUND');
    await who.ada.post(`/teams/${ids.produto}/members`, { userId: ids.caio }).expect((response) => {
      expect(response.status).toBeLessThan(300);
    });
  });

  it('RNF02: a API diz quem pode mexer na reserva', async () => {
    await reset();
    const id = idOf(
      await book(who.caio, rooms.big, {
        ...slot(6, '09:00', '10:00'),
        participantIds: [ids.lia],
      }),
    );
    const may = async (client: Client) =>
      ((await client.get(`/reservations/${id}`).expect(200)).body as { canManage: boolean })
        .canManage;
    expect(await may(who.caio)).toBe(true);
    expect(await may(who.marina)).toBe(true);
    expect(await may(who.ada)).toBe(true);
    expect(await may(who.lia)).toBe(false);
  });

  it('RF81: a anonimização apaga o nome também dos avisos já gravados', async () => {
    await reset();
    const eva = await app.user('Eva Souza', 'collaborator', ids.produto);
    const session = await app.signIn(eva.email);
    await book(session, rooms.big, slot(7, '09:00', '10:00')).expect(201);
    const mine = { userId: ids.marina, type: 'approval_requested' as const };
    const mentioned = async () =>
      (await app.db.prisma.notification.findMany({ where: mine })).filter((one) =>
        JSON.stringify([one.message, one.payload]).includes('Eva Souza'),
      ).length;
    expect(await mentioned()).toBe(1);
    await who.ada.post(`/users/${eva.id}/anonymize`, {}).expect(200);
    expect(await mentioned()).toBe(0);
  });

  it('RF81: a anonimização apaga o nome digitado por outra pessoa no motivo', async () => {
    await reset();
    const eva = await app.user('Eva Souza', 'collaborator', ids.produto);
    const created = await book(who.caio, rooms.big, slot(7, '09:00', '10:00')).expect(201);
    const { id } = created.body as { id: string };
    await who.marina
      .post(`/reservations/${id}/refuse`, { reason: 'Sala reservada para eva souza' })
      .expect(204);

    await who.ada.post(`/users/${eva.id}/anonymize`, {}).expect(200);

    const left = [
      await app.db.prisma.reservationStatusControl.findMany(),
      await app.db.prisma.notification.findMany(),
      await app.db.prisma.auditLog.findMany(),
    ];
    expect(JSON.stringify(left).toLowerCase()).not.toContain('eva souza');
    const control = await app.db.prisma.reservationStatusControl.findUniqueOrThrow({
      where: { reservationId: id },
    });
    expect(control.statusReason).toBe('Sala reservada para Usuário removido');
  });
});
