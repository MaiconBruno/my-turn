import '../helpers/env-limits';
import { itemsOf, reserve, startApp, statusOf, workday, type TestApp } from '../helpers/app';

type Client = Awaited<ReturnType<TestApp['signIn']>>;
type Body = Record<string, unknown>;
type Named = { id: string; name: string; email?: string };
type Tx = Parameters<Parameters<TestApp['db']['prisma']['$transaction']>[0]>[0];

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

  const pendingOf = async (client: Client, query = '') => ({
    reservations: itemsOf(await client.get(`/pending/reservations${query}`).expect(200)),
    transfers: itemsOf(await client.get('/pending/transfers').expect(200)),
    managerRequests: itemsOf(await client.get('/pending/manager-requests').expect(200)),
  });
  const teamOf = async (userId: string) =>
    (await app.db.prisma.user.findUniqueOrThrow({ where: { id: userId } })).teamId;

  it('UC25, RF54: o gerente vira gerente do que cria e não escolhe quem gerencia', async () => {
    const teams = itemsOf(await marina.get('/teams').expect(200));

    expect(names(teams)).toEqual(['Produto']);
    expect(teams[0]).toMatchObject({ managerIds: [ids.marina], memberCount: 1 });
    const people = async (kind: string) =>
      itemsOf(await marina.get(`/teams/${ids.produto}/${kind}`).expect(200));
    expect(await people('managers')).toEqual([
      expect.objectContaining({ id: ids.marina, email: 'marina@falqon.test' }),
    ]);
    expect(await people('members')).toEqual([
      expect.objectContaining({ id: ids.caio, email: 'ca***@falqon.test' }),
    ]);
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
    const users = itemsOf<Named>(await marina.get('/users').expect(200));

    expect(names(users)).toEqual(['Caio', 'Solta']);
    expect(users[0]?.email).toBe('ca***@falqon.test');
    const member = await marina.get(`/users?teamId=${ids.produto}`).expect(200);
    expect(names(itemsOf(member))).toEqual(['Caio']);
    expect(names(itemsOf(await marina.get('/users?teamId=none').expect(200)))).toEqual(['Solta']);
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

    expect(itemsOf(await marina.get('/invitations').expect(200))).toEqual([
      expect.objectContaining({ email: 'no***@falqon.test', teamName: 'Produto' }),
    ]);
    expect(itemsOf(await otavio.get('/invitations').expect(200))).toEqual([]);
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
    expect(itemsOf(await marina.get('/team-transfers').expect(200))).toEqual([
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
    const filtered = await pendingOf(marina, `?teamId=${ids.produto}`);
    expect(filtered.reservations).toHaveLength(1);
    expect((await pendingOf(admin, `?teamId=${ids.operacoes}`)).reservations).toEqual([
      expect.objectContaining({ id: theirs.id }),
    ]);
    expect(
      code(await marina.get(`/pending/reservations?teamId=${ids.operacoes}`).expect(403)),
    ).toBe('FORBIDDEN_SCOPE');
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
    expect(itemsOf(await marina.get('/team-manager-requests').expect(200))).toEqual([
      { id: request, type: 'join', teamName: 'Produto', toManagerName: 'Otavio' },
    ]);
    expect((await pendingOf(marina)).managerRequests).toEqual([]);
    expect((await pendingOf(otavio)).managerRequests).toHaveLength(1);
    expect(code(await marina.post(`/team-manager-requests/${request}/accept`).expect(403))).toBe(
      'FORBIDDEN_SCOPE',
    );
    await otavio.post(`/team-manager-requests/${request}/accept`).expect(204);
    expect(names(itemsOf(await otavio.get('/teams').expect(200)))).toEqual([
      'Operacoes',
      'Produto',
    ]);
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

    expect(itemsOf(await marina.get('/teams').expect(200))).toEqual([]);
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

  /** Segura a trava de membros, faz a mudança e só então deixa o pedido que chegou terminar. */
  const duringMembershipChange = async (
    change: (tx: Tx) => Promise<unknown>,
    request: () => PromiseLike<{ status: number; body: unknown }>,
  ) => {
    let response!: Promise<{ status: number; body: unknown }>;
    await app.db.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended('membership', 0))`;
      await change(tx);
      response = Promise.resolve(request().then((one) => one));
      await new Promise((resolve) => setTimeout(resolve, 500));
    });
    return response;
  };

  const freshTeam = async (name: string) => {
    const manager = await app.user(`Gerente ${name}`, 'manager');
    const client = await app.signIn(`gerente.${name.toLowerCase()}@falqon.test`);
    const teamId = idOf(await client.post('/teams', { name }).expect(201));
    return { client, teamId, managerId: manager.id };
  };

  it('UC16, RF61: a aprovação espera a mudança de equipe em andamento', async () => {
    const origin = await freshTeam('Origem');
    const owner = await app.user('Viajante', 'collaborator', origin.teamId);
    const room = await app.db.prisma.resource.create({
      data: { name: 'Sala D', category: 'room', location: '1', capacity: 4, bookingMode: 'hourly' },
    });
    const booking = await reserve(app, {
      resourceId: room.id,
      ownerId: owner.id,
      status: 'pending',
      startAt: workday(3, '14:00'),
      endAt: workday(3, '15:00'),
    });

    const response = await duringMembershipChange(
      (tx) => tx.user.update({ where: { id: owner.id }, data: { teamId: ids.operacoes } }),
      () => origin.client.post(`/reservations/${booking.id}/approve`),
    );

    expect(code(response)).toBe('FORBIDDEN_SCOPE');
    await expect(statusOf(app, booking.id)).resolves.toBe('pending');
  });

  it('RNF02: quem acabou de sair da gerência não renomeia a equipe', async () => {
    const left = await freshTeam('Saida');

    const response = await duringMembershipChange(
      (tx) => tx.teamManager.deleteMany({ where: { teamId: left.teamId } }),
      () => left.client.patch(`/teams/${left.teamId}`, { name: 'Tarde demais' }),
    );

    expect(code(response)).toBe('FORBIDDEN_SCOPE');
  });

  it('UC31, RF64: o convite reenviado pelo admin continua de quem convidou', async () => {
    const own = await freshTeam('Convites');
    const invite = { email: 'reenvio@falqon.test', role: 'collaborator', teamId: own.teamId };
    const sent = idOf(await own.client.post('/invitations', invite).expect(201));

    const again = idOf(await admin.post(`/invitations/${sent}/resend`).expect(200));

    expect(itemsOf(await own.client.get('/invitations').expect(200))).toEqual([
      expect.objectContaining({ id: again }),
    ]);
    await own.client.post(`/invitations/${again}/cancel`).expect(204);
  });

  it('UC26, RF53: o admin definir gerentes cancela o pedido de entrada, não o de passagem', async () => {
    const one = await freshTeam('Dupla');
    const partner = await app.user('Parceria', 'manager');
    const guest = await app.user('Convidada', 'manager');
    const managers = (list: string[]) =>
      admin.put(`/teams/${one.teamId}/managers`, { managerIds: list }).expect(204);
    await managers([one.managerId, partner.id]);
    const ask = async (toManagerId: string, type: string) =>
      idOf(
        await one.client
          .post('/team-manager-requests', { teamId: one.teamId, toManagerId, type })
          .expect(201),
      );
    const handover = await ask(partner.id, 'handover');
    const join = await ask(guest.id, 'join');

    await managers([one.managerId, partner.id, guest.id]);

    const statusOfRequest = async (id: string) =>
      (await app.db.prisma.teamManagerRequest.findUniqueOrThrow({ where: { id } })).status;
    await expect(statusOfRequest(handover)).resolves.toBe('pending');
    await expect(statusOfRequest(join)).resolves.toBe('canceled');
    await expect(
      app.db.prisma.notification.count({
        where: { userId: one.managerId, type: 'manager_request_decided' },
      }),
    ).resolves.toBe(1);
    await expect(
      app.db.prisma.auditLog.count({
        where: { action: 'manager_request_canceled', entityId: join },
      }),
    ).resolves.toBe(1);
  });

  it('UC08, UC26, RF12: recusar não muda equipe nem gerência', async () => {
    const one = await freshTeam('Recusa');
    const temp = await app.user('Fica', 'collaborator', one.teamId);
    const transfer = idOf(
      await one.client
        .post('/team-transfers', { userId: temp.id, toTeamId: ids.operacoes })
        .expect(201),
    );
    const invitee = await app.user('Recusante', 'manager');
    const request = idOf(
      await one.client
        .post('/team-manager-requests', {
          teamId: one.teamId,
          toManagerId: invitee.id,
          type: 'handover',
        })
        .expect(201),
    );

    await otavio.post(`/team-transfers/${transfer}/refuse`).expect(204);
    const refuser = await app.signIn('recusante@falqon.test');
    await refuser.post(`/team-manager-requests/${request}/refuse`).expect(204);

    await expect(teamOf(temp.id)).resolves.toBe(one.teamId);
    await expect(
      app.db.prisma.teamManager.findMany({ where: { teamId: one.teamId } }),
    ).resolves.toEqual([expect.objectContaining({ userId: one.managerId })]);
  });

  it('UC08, UC26: duas respostas simultâneas ao mesmo pedido, só uma vale', async () => {
    const one = await freshTeam('Corrida');
    const temp = await app.user('Alvo', 'collaborator', one.teamId);
    const transfer = idOf(
      await one.client
        .post('/team-transfers', { userId: temp.id, toTeamId: ids.operacoes })
        .expect(201),
    );
    const invitee = await app.user('Indecisa', 'manager');
    const request = idOf(
      await one.client
        .post('/team-manager-requests', {
          teamId: one.teamId,
          toManagerId: invitee.id,
          type: 'join',
        })
        .expect(201),
    );
    const answerer = await app.signIn('indecisa@falqon.test');

    const transfers = await Promise.all([
      otavio.post(`/team-transfers/${transfer}/accept`),
      otavio.post(`/team-transfers/${transfer}/refuse`),
    ]);
    const requests = await Promise.all([
      answerer.post(`/team-manager-requests/${request}/accept`),
      answerer.post(`/team-manager-requests/${request}/refuse`),
    ]);

    expect(transfers.map((result) => result.status).sort()).toEqual([204, 409]);
    expect(requests.map((result) => result.status).sort()).toEqual([204, 409]);
  });

  it('RF55, RNF24: aceites simultâneos não passam do limite de 3 equipes', async () => {
    const receiver = await app.user('Lotada', 'manager');
    const client = await app.signIn('lotada@falqon.test');
    await client.post('/teams', { name: 'L1' }).expect(201);
    await client.post('/teams', { name: 'L2' }).expect(201);
    const requests: string[] = [];
    for (const name of ['Alfa', 'Beta']) {
      const one = await freshTeam(name);
      const body = { teamId: one.teamId, toManagerId: receiver.id, type: 'join' };
      requests.push(idOf(await one.client.post('/team-manager-requests', body).expect(201)));
    }

    const results = await Promise.all(
      requests.map((id) => client.post(`/team-manager-requests/${id}/accept`)),
    );

    expect(results.map((result) => result.status).sort()).toEqual([204, 422]);
    await expect(app.db.prisma.teamManager.count({ where: { userId: receiver.id } })).resolves.toBe(
      3,
    );
  });

  it('RNF02: o colaborador não usa as rotas do gerente', async () => {
    await app.user('Curiosa');
    const client = await app.signIn('curiosa@falqon.test');
    for (const path of [
      '/teams',
      '/teams/options',
      '/teams/directory',
      '/users/options',
      '/team-transfers',
      '/team-transfers/candidates',
      '/team-manager-requests',
      '/team-manager-requests/candidates',
      '/pending/reservations',
      '/pending/transfers',
      '/pending/manager-requests',
      '/invitations',
    ]) {
      expect(code(await client.get(path).expect(403))).toBe('FORBIDDEN_ROLE');
    }
  });
});
