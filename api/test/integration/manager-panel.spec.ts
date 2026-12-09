import '../helpers/env-limits';
import { reserve, startApp, statusOf, workday, type TestApp } from '../helpers/app';

type Client = Awaited<ReturnType<TestApp['signIn']>>;
type Body = Record<string, unknown>;
type Named = { id: string; name: string; email?: string };

const code = (response: { body: unknown }) => (response.body as Body).code;
const idOf = (response: { body: unknown }) => (response.body as { id: string }).id;
const names = (list: unknown) => (list as Named[]).map((one) => one.name);
const MISSING = '00000000-0000-4000-8000-000000000000';

describe('painel do gerente', () => {
  let app: TestApp;
  let admin: Client;
  let marina: Client;
  let otavio: Client;
  const ids = {} as Record<
    'marina' | 'otavio' | 'produto' | 'operacoes' | 'caio' | 'rui' | 'solta',
    string
  >;

  beforeAll(async () => {
    app = await startApp();
    await app.user('Ada Admin', 'admin');
    ids.marina = (await app.user('Marina', 'manager')).id;
    ids.otavio = (await app.user('Otavio', 'manager')).id;
    admin = await app.signIn('ada.admin@falqon.test');
    marina = await app.signIn('marina@falqon.test');
    otavio = await app.signIn('otavio@falqon.test');
    ids.produto = idOf(await marina.post('/teams', { name: 'Produto' }).expect(201));
    ids.operacoes = idOf(await otavio.post('/teams', { name: 'Operacoes' }).expect(201));
    ids.caio = (await app.user('Caio', 'collaborator', ids.produto)).id;
    ids.rui = (await app.user('Rui', 'collaborator', ids.operacoes)).id;
    ids.solta = (await app.user('Solta')).id;
  });

  afterAll(async () => {
    await app.close();
  });

  const pendingOf = async (client: Client, query = '') =>
    (await client.get(`/pending${query}`).expect(200)).body as Record<string, Body[]>;
  const teamOf = async (userId: string) =>
    (await app.db.prisma.user.findUniqueOrThrow({ where: { id: userId } })).teamId;

  it('UC25, RF54: o gerente vira gerente do que cria e não escolhe quem gerencia', async () => {
    const teams = (await marina.get('/teams').expect(200)).body as Body[];

    expect(names(teams)).toEqual(['Produto']);
    expect(teams[0]).toMatchObject({
      managers: [{ id: ids.marina, email: 'marina@falqon.test' }],
      members: [{ id: ids.caio, email: 'ca***@falqon.test' }],
    });
    const chosen = { name: 'Outra', managerIds: [ids.otavio] };
    expect(code(await marina.post('/teams', chosen).expect(403))).toBe('FORBIDDEN_ROLE');
    expect(names((await marina.get('/teams/directory').expect(200)).body)).toEqual([
      'Operacoes',
      'Produto',
    ]);
  });

  it('RNF02: edita só a própria equipe e não define gerentes nem remove membros', async () => {
    await marina.patch(`/teams/${ids.produto}`, { name: 'Produto' }).expect(204);
    const other = await marina.patch(`/teams/${ids.operacoes}`, { name: 'Minha' }).expect(403);
    expect(code(other)).toBe('FORBIDDEN_SCOPE');
    await marina.put(`/teams/${ids.produto}/managers`, { managerIds: [ids.marina] }).expect(403);
    await marina.post(`/teams/${ids.produto}/members/${ids.caio}/remove`).expect(403);
    await marina.post('/users/anything/block').expect(403);
  });

  it('UC27, RF51, RF82: vê os membros e quem está sem equipe, com o e-mail mascarado', async () => {
    const users = (await marina.get('/users').expect(200)).body as Named[];

    expect(names(users)).toEqual(['Caio', 'Solta']);
    expect(users[0]?.email).toBe('ca***@falqon.test');
    const member = await marina.get(`/users?teamId=${ids.produto}`).expect(200);
    expect(names(member.body)).toEqual(['Caio']);
    expect(names((await marina.get('/users?teamId=none').expect(200)).body)).toEqual(['Solta']);
    const other = await marina.get(`/users?teamId=${ids.operacoes}`).expect(403);
    expect(code(other)).toBe('FORBIDDEN_SCOPE');
  });

  it('UC28, RF52: adiciona direto só quem está sem equipe, e só à própria equipe', async () => {
    const taken = await marina.post(`/teams/${ids.produto}/members`, { userId: ids.rui });
    expect(code(taken)).toBe('USER_ALREADY_IN_TEAM');
    const other = await marina.post(`/teams/${ids.operacoes}/members`, { userId: ids.solta });
    expect(code(other)).toBe('FORBIDDEN_SCOPE');

    await marina.post(`/teams/${ids.produto}/members`, { userId: ids.solta }).expect(204);

    await expect(teamOf(ids.solta)).resolves.toBe(ids.produto);
  });

  it('UC02, UC31, RF04, RF64: convida colaborador para a equipe e cuida só do que enviou', async () => {
    const invite = { email: 'novato@falqon.test', role: 'collaborator', teamId: ids.produto };
    const asManager = await marina.post('/invitations', { ...invite, role: 'manager' });
    expect(code(asManager)).toBe('MANAGER_INVITE_FORBIDDEN');
    const noTeam = await marina.post('/invitations', { email: invite.email, role: invite.role });
    expect(code(noTeam)).toBe('VALIDATION_ERROR');
    const other = await marina.post('/invitations', { ...invite, teamId: ids.operacoes });
    expect(code(other)).toBe('FORBIDDEN_SCOPE');

    const sent = idOf(await marina.post('/invitations', invite).expect(201));

    expect((await marina.get('/invitations').expect(200)).body).toEqual([
      expect.objectContaining({ email: 'no***@falqon.test', teamName: 'Produto' }),
    ]);
    expect((await otavio.get('/invitations').expect(200)).body).toEqual([]);
    expect(code(await otavio.post(`/invitations/${sent}/cancel`).expect(403))).toBe(
      'FORBIDDEN_SCOPE',
    );
    expect(code(await otavio.post(`/invitations/${sent}/resend`).expect(403))).toBe(
      'FORBIDDEN_SCOPE',
    );
    const again = idOf(await marina.post(`/invitations/${sent}/resend`).expect(200));
    await marina.post(`/invitations/${again}/cancel`).expect(204);
  });

  it('UC07, UC32, RF11, RF67, RF68: pede pelo destino, não repete e cancela o que pediu', async () => {
    const candidates = (await marina.get('/team-transfers/candidates').expect(200)).body as Body[];
    expect(candidates.find((one) => one.id === ids.rui)).toEqual({
      id: ids.rui,
      name: 'Rui',
      team: { id: ids.operacoes, name: 'Operacoes' },
    });
    const ask = (userId: string, toTeamId: string) =>
      marina.post('/team-transfers', { userId, toTeamId });
    expect(code(await ask(MISSING, ids.produto))).toBe('USER_NOT_FOUND');
    expect(code(await ask(ids.rui, MISSING))).toBe('TEAM_NOT_FOUND');
    expect(code(await ask(ids.rui, ids.operacoes))).toBe('VALIDATION_ERROR');
    expect(code(await ask(ids.marina, ids.produto))).toBe('VALIDATION_ERROR');

    const transfer = idOf(await ask(ids.rui, ids.produto).expect(201));

    expect(code(await ask(ids.rui, ids.produto))).toBe('TRANSFER_ALREADY_PENDING');
    expect((await marina.get('/team-transfers').expect(200)).body).toEqual([
      { id: transfer, userName: 'Rui', fromTeamName: 'Operacoes', toTeamName: 'Produto' },
    ]);
    // O pedido é o aceite de quem pediu: só a outra ponta decide (RF12).
    expect((await pendingOf(marina)).transfers).toEqual([]);
    expect(code(await marina.post(`/team-transfers/${transfer}/accept`).expect(403))).toBe(
      'FORBIDDEN_SCOPE',
    );
    expect((await pendingOf(otavio)).transfers).toHaveLength(1);
    await expect(
      app.db.prisma.notification.count({
        where: { userId: ids.otavio, type: 'transfer_requested' },
      }),
    ).resolves.toBe(1);
    expect(code(await otavio.post(`/team-transfers/${transfer}/cancel`).expect(403))).toBe(
      'FORBIDDEN_SCOPE',
    );
    await marina.post(`/team-transfers/${transfer}/cancel`).expect(204);
    expect(code(await marina.post(`/team-transfers/${transfer}/cancel`).expect(409))).toBe(
      'TRANSFER_ALREADY_DECIDED',
    );
    expect(code(await admin.post(`/team-transfers/${MISSING}/cancel`).expect(404))).toBe(
      'TRANSFER_NOT_FOUND',
    );
  });

  it('UC08, RF12: a origem pede, o destino aceita e o colaborador muda de equipe', async () => {
    const temp = await app.user('Temp', 'collaborator', ids.produto);
    const body = { userId: temp.id, toTeamId: ids.operacoes };
    const transfer = idOf(await marina.post('/team-transfers', body).expect(201));

    await otavio.post(`/team-transfers/${transfer}/accept`).expect(204);

    await expect(teamOf(temp.id)).resolves.toBe(ids.operacoes);
    await expect(
      app.db.prisma.teamTransfer.findUniqueOrThrow({ where: { id: transfer } }),
    ).resolves.toMatchObject({ fromManagerId: ids.marina, toManagerId: ids.otavio });
    const far = { userId: temp.id, toTeamId: ids.operacoes };
    expect(code(await marina.post('/team-transfers', far))).toBe('VALIDATION_ERROR');
  });

  it('UC16, UC29, RF61: decide só as reservas de quem está nas equipes dele', async () => {
    const room = await app.db.prisma.resource.create({
      data: { name: 'Sala C', category: 'room', location: '1', capacity: 4, bookingMode: 'hourly' },
    });
    const book = (ownerId: string, time: string, end: string) =>
      reserve(app, {
        resourceId: room.id,
        ownerId,
        status: 'pending',
        startAt: workday(3, time),
        endAt: workday(3, end),
      });
    const mine = await book(ids.caio, '09:00', '10:00');
    const theirs = await book(ids.rui, '11:00', '12:00');

    expect((await pendingOf(marina)).reservations).toEqual([
      expect.objectContaining({ id: mine.id, teamName: 'Produto' }),
    ]);
    const filtered = await pendingOf(marina, `?teamId=${ids.produto}&type=reservations`);
    expect(filtered.reservations).toHaveLength(1);
    expect((await pendingOf(admin, `?teamId=${ids.operacoes}`)).reservations).toEqual([
      expect.objectContaining({ id: theirs.id }),
    ]);
    expect(code(await marina.get(`/pending?teamId=${ids.operacoes}`).expect(403))).toBe(
      'FORBIDDEN_SCOPE',
    );
    expect(code(await marina.post(`/reservations/${theirs.id}/approve`).expect(403))).toBe(
      'FORBIDDEN_SCOPE',
    );
    await marina.post(`/reservations/${mine.id}/approve`).expect(204);
    await expect(statusOf(app, mine.id)).resolves.toBe('confirmed');
    await expect(statusOf(app, theirs.id)).resolves.toBe('pending');
  });

  it('UC26, RF56, RF57: integra com o aceite de quem recebe, e só dele', async () => {
    const candidates = (await marina.get('/team-manager-requests/candidates').expect(200))
      .body as Body[];
    expect(candidates).toEqual([{ id: ids.otavio, name: 'Otavio' }]);
    const ask = (teamId: string, toManagerId: string, type = 'join') =>
      marina.post('/team-manager-requests', { teamId, toManagerId, type });
    expect(code(await ask(MISSING, ids.otavio))).toBe('TEAM_NOT_FOUND');
    expect(code(await ask(ids.operacoes, ids.otavio))).toBe('FORBIDDEN_SCOPE');
    expect(code(await ask(ids.produto, ids.caio))).toBe('NOT_A_MANAGER');
    expect(code(await ask(ids.produto, ids.marina))).toBe('NOT_A_MANAGER');

    const request = idOf(await ask(ids.produto, ids.otavio).expect(201));

    expect(code(await ask(ids.produto, ids.otavio))).toBe('MANAGER_REQUEST_ALREADY_PENDING');
    expect((await marina.get('/team-manager-requests').expect(200)).body).toEqual([
      { id: request, type: 'join', teamName: 'Produto', toManagerName: 'Otavio' },
    ]);
    expect((await pendingOf(marina)).managerRequests).toEqual([]);
    expect((await pendingOf(otavio)).managerRequests).toHaveLength(1);
    expect(code(await marina.post(`/team-manager-requests/${request}/accept`).expect(403))).toBe(
      'FORBIDDEN_SCOPE',
    );
    await otavio.post(`/team-manager-requests/${request}/accept`).expect(204);
    expect(names((await otavio.get('/teams').expect(200)).body)).toEqual(['Operacoes', 'Produto']);
    expect(code(await ask(ids.produto, ids.otavio))).toBe('VALIDATION_ERROR');
  });

  it('UC26, RF56: ao passar a equipe, quem passou sai e perde os pedidos que fez nela', async () => {
    const temp = await app.user('Temporario', 'collaborator', ids.produto);
    const rafa = await app.user('Rafa', 'manager');
    const transfer = idOf(
      await marina.post('/team-transfers', { userId: ids.rui, toTeamId: ids.produto }).expect(201),
    );
    const body = { teamId: ids.produto, toManagerId: rafa.id, type: 'handover' };
    const request = idOf(await marina.post('/team-manager-requests', body).expect(201));

    await (
      await app.signIn('rafa@falqon.test')
    )
      .post(`/team-manager-requests/${request}/accept`)
      .expect(204);

    expect((await marina.get('/teams').expect(200)).body).toEqual([]);
    await expect(
      app.db.prisma.teamTransfer.findUniqueOrThrow({ where: { id: transfer } }),
    ).resolves.toMatchObject({ status: 'canceled' });
    await expect(teamOf(temp.id)).resolves.toBe(ids.produto);
  });

  it('RF55, RNF24: o limite de 3 equipes vale para criar e para receber pedido', async () => {
    const lia = await app.user('Lia', 'manager');
    const client = await app.signIn('lia@falqon.test');
    const results = await Promise.all(
      ['A', 'B', 'C', 'D'].map((name) => client.post('/teams', { name })),
    );

    expect(results.map((one) => one.status).sort()).toEqual([201, 201, 201, 422]);
    const refused = results.filter((one) => one.status === 422);
    expect(refused.map(code)).toEqual(['MANAGER_TEAM_LIMIT']);
    const body = { teamId: ids.operacoes, toManagerId: lia.id, type: 'join' };
    expect(code(await otavio.post('/team-manager-requests', body))).toBe('MANAGER_TEAM_LIMIT');
  });

  it('RF68: dois pedidos simultâneos do mesmo colaborador deixam um pendente', async () => {
    const temp = await app.user('Disputado', 'collaborator', ids.operacoes);
    const rafa = await app.signIn('rafa@falqon.test');
    const body = { userId: temp.id, toTeamId: ids.produto };

    const results = await Promise.all([
      rafa.post('/team-transfers', body),
      otavio.post('/team-transfers', body),
    ]);

    expect(results.map((one) => one.status).sort()).toEqual([201, 422]);
  });
});
