// Defeitos apontados na revisão do PR #12.
import '../helpers/env-limits';
import { PASSWORD, reserve, startApp, statusOf, workday, type TestApp } from '../helpers/app';

type Client = Awaited<ReturnType<TestApp['signIn']>>;
type Body = Record<string, unknown>;

const code = (response: { body: unknown }) => (response.body as Body).code;

describe('painel: segurança, concorrência e consistência', () => {
  let app: TestApp;
  let admin: Client;
  let seq = 0;

  beforeAll(async () => {
    app = await startApp();
    await app.user('Ada Admin', 'admin');
    admin = await app.signIn('ada.admin@falqon.test');
  });

  afterAll(async () => {
    await app.close();
  });

  const person = (role: 'manager' | 'collaborator' = 'collaborator', teamId?: string) =>
    app.user(`Pessoa ${String((seq += 1))}`, role, teamId);

  const team = async (...managerIds: string[]) =>
    (
      (await admin.post('/teams', { name: `Equipe ${String((seq += 1))}`, managerIds }).expect(201))
        .body as { id: string }
    ).id;

  it('RF50: a busca por nome ignora maiúsculas e respeita o que o perfil vê', async () => {
    const mine = await app.user('Zuleica Alvo', 'manager');
    const mineTeam = await team(mine.id);
    await app.user('Zuleica Dentro', 'collaborator', mineTeam);
    const other = await app.user('Gerente de fora', 'manager');
    await app.user('Zuleica Fora', 'collaborator', await team(other.id));
    const names = async (client: typeof admin) =>
      (
        (await client.get('/users?name=zuleica').expect(200)).body as { items: { name: string }[] }
      ).items.map((item) => item.name);

    await expect(names(admin)).resolves.toEqual(['Zuleica Alvo', 'Zuleica Dentro', 'Zuleica Fora']);
    await expect(names(await app.signIn(mine.email))).resolves.toEqual(['Zuleica Dentro']);
    await admin.get(`/users?name=${'a'.repeat(101)}`).expect(422);
  });

  it('RNF04: o token do convite não vai para a auditoria', async () => {
    await admin
      .post('/invitations', { email: 'segredo@falqon.test', role: 'collaborator' })
      .expect(201);
    const token = String(app.outbox.at(-1)?.token);

    await app
      .anonymous()
      .post(`/api/invitation-links/${token}/accept`)
      .send({ name: 'Alguém', password: 'curta' })
      .expect(422);

    const logs = await app.db.prisma.auditLog.findMany({ where: { action: 'WEAK_PASSWORD' } });
    expect(logs).toHaveLength(1);
    expect(JSON.stringify(logs)).not.toContain(token);
  });

  it('RNF24: dois aceites ao mesmo tempo não passam o gerente de 3 equipes', async () => {
    const target = await person('manager');
    await team(target.id);
    await team(target.id);
    const requests = [];
    for (let i = 0; i < 2; i += 1) {
      const from = await person('manager');
      requests.push(
        await app.db.prisma.teamManagerRequest.create({
          data: {
            type: 'join',
            teamId: await team(from.id),
            fromManagerId: from.id,
            toManagerId: target.id,
          },
        }),
      );
    }

    const responses = await Promise.all(
      requests.map((one) => admin.post(`/team-manager-requests/${one.id}/accept`)),
    );

    expect(responses.map((r) => r.status).sort()).toEqual([204, 422]);
    await expect(app.db.prisma.teamManager.count({ where: { userId: target.id } })).resolves.toBe(
      3,
    );
  });

  it('RF07: ninguém vira administrador, e a conta de administrador é intocável', async () => {
    const collaborator = await person('collaborator');
    await admin.patch(`/users/${collaborator.id}/role`, { role: 'admin' }).expect(422);
    // Mesmo que exista outra conta de administrador no banco, ela é protegida.
    const other = await app.user('Bia Admin', 'admin');

    for (const response of [
      await admin.patch(`/users/${other.id}/role`, { role: 'collaborator' }),
      await admin.post(`/users/${other.id}/block`),
      await admin.get(`/users/${other.id}/block-preview`),
      await admin.post(`/users/${other.id}/anonymize`),
    ]) {
      expect((response.body as { code: string }).code).toBe('ADMIN_PROTECTED');
    }
    await expect(
      app.db.prisma.user.findUniqueOrThrow({ where: { id: other.id } }),
    ).resolves.toMatchObject({ role: 'admin', isBlocked: false, anonymizedAt: null });
    await app.db.prisma.user.update({ where: { id: other.id }, data: { role: 'collaborator' } });
  });

  it('RF79: o último gerente não sai nem de equipe vazia', async () => {
    const manager = await person('manager');
    await team(manager.id);

    const response = await admin.patch(`/users/${manager.id}/role`, { role: 'collaborator' });

    expect(code(response)).toBe('LAST_TEAM_MANAGER');
  });

  it('RNF24: aceitar a transferência enquanto o colaborador é removido não dá erro interno', async () => {
    const from = await person('manager');
    const fromTeamId = await team(from.id);
    const toTeamId = await team((await person('manager')).id);
    for (let i = 0; i < 5; i += 1) {
      const member = await person('collaborator', fromTeamId);
      const transfer = await app.db.prisma.teamTransfer.create({
        data: { userId: member.id, fromTeamId, toTeamId, requestedById: from.id },
      });

      const responses = await Promise.all([
        admin.post(`/team-transfers/${transfer.id}/accept`),
        admin.post(`/teams/${fromTeamId}/members/${member.id}/remove`),
      ]);

      expect(responses.map((r) => r.status)).not.toContain(500);
    }
  });

  it('UC25: incluir um co-gerente não cancela pedidos; tirar quem pediu cancela e avisa', async () => {
    const from = await person('manager');
    const guest = await person('manager');
    const extra = await person('manager');
    const teamId = await team(from.id);
    const otherTeamId = await team((await person('manager')).id);
    const member = await person('collaborator', teamId);
    const request = await app.db.prisma.teamManagerRequest.create({
      data: { type: 'join', teamId, fromManagerId: from.id, toManagerId: guest.id },
    });
    const transfer = await app.db.prisma.teamTransfer.create({
      data: {
        userId: member.id,
        fromTeamId: teamId,
        toTeamId: otherTeamId,
        requestedById: from.id,
      },
    });
    const statuses = async () => [
      (await app.db.prisma.teamManagerRequest.findUniqueOrThrow({ where: { id: request.id } }))
        .status,
      (await app.db.prisma.teamTransfer.findUniqueOrThrow({ where: { id: transfer.id } })).status,
    ];

    await admin.put(`/teams/${teamId}/managers`, { managerIds: [from.id, extra.id] }).expect(204);
    await expect(statuses()).resolves.toEqual(['pending', 'pending']);

    await admin.put(`/teams/${teamId}/managers`, { managerIds: [extra.id] }).expect(204);
    await expect(statuses()).resolves.toEqual(['canceled', 'canceled']);
    await expect(
      app.db.prisma.notification.count({
        where: { userId: from.id, type: { in: ['transfer_decided', 'manager_request_decided'] } },
      }),
    ).resolves.toBe(2);
  });

  it('RF13: quem sai da equipe por mudança de nível é avisado, e o gerente também', async () => {
    const manager = await person('manager');
    const teamId = await team(manager.id);
    const member = await person('collaborator', teamId);

    await admin.patch(`/users/${member.id}/role`, { role: 'manager' }).expect(204);

    for (const userId of [member.id, manager.id]) {
      await expect(
        app.db.prisma.notification.count({ where: { userId, type: 'team_changed' } }),
      ).resolves.toBe(1);
    }
  });

  it('RF69, RF27: a reserva em andamento ocupa unidades na redução, e não é cancelada', async () => {
    const owner = await person();
    const resource = await app.db.prisma.resource.create({
      data: { name: 'Projetor', category: 'equipment', quantity: 3, bookingMode: 'hourly' },
    });
    const book = (startAt: Date, endAt: Date, quantity: number) =>
      reserve(app, { resourceId: resource.id, ownerId: owner.id, startAt, endAt, quantity });
    const running = await book(new Date(Date.now() - 3_600_000), workday(2, '12:00'), 2);
    const future = await book(workday(1, '09:00'), workday(1, '10:00'), 1);

    await admin
      .patch(`/resources/${resource.id}`, {
        name: 'Projetor',
        quantity: 2,
        confirmImpact: true,
        bookingMode: 'hourly',
      })
      .expect(200);

    await expect(statusOf(app, future.id)).resolves.toBe('canceled');
    await expect(statusOf(app, running.id)).resolves.toBe('confirmed');
  });

  it('UC34, RF81: anonimizar troca o e-mail, derruba a sessão e renomeia a agenda', async () => {
    const target = await person();
    const room = await app.db.prisma.resource.create({
      data: { name: 'Sala B', category: 'room', location: '1', capacity: 4, bookingMode: 'hourly' },
    });
    const booking = await reserve(app, {
      resourceId: room.id,
      ownerId: target.id,
      startAt: workday(5, '09:00'),
      endAt: workday(5, '10:00'),
    });
    const session = await app.signIn(target.email);

    await admin.post(`/users/${target.id}/anonymize`).expect(200);

    const after = await app.db.prisma.user.findUniqueOrThrow({ where: { id: target.id } });
    expect(after.email).toMatch(/@anonimizado\.invalid$/);
    await session.get('/auth/me').expect(401);
    await app
      .anonymous()
      .post('/api/auth/login')
      .send({ email: target.email, password: PASSWORD })
      .expect(401);
    await expect(
      app.db.prisma.reservationAgendaView.findFirstOrThrow({
        where: { reservationId: booking.id },
      }),
    ).resolves.toMatchObject({ ownerName: 'Usuário removido' });
  });

  it('RNF02: as rotas só do administrador recusam gerente e colaborador', async () => {
    const id = '00000000-0000-4000-8000-000000000000';
    for (const role of ['manager', 'collaborator'] as const) {
      const client = await app.signIn((await person(role)).email);
      const responses = await Promise.all([
        ...[
          '/settings',
          '/audit',
          `/users/${id}/block-preview`,
          `/users/${id}/anonymize-preview`,
        ].map((path) => client.get(path)),
        ...[
          '/resources',
          `/users/${id}/block`,
          `/users/${id}/anonymize`,
          `/resources/${id}/deactivate`,
          `/teams/${id}/members/${id}/remove`,
        ].map((path) => client.post(path, {})),
        client.patch(`/users/${id}/role`, {}),
        client.patch(`/resources/${id}`, {}),
        client.put('/settings/business-hours', {}),
        client.put(`/teams/${id}/managers`, {}),
      ]);

      expect(new Set(responses.map((r) => r.status))).toEqual(new Set([403]));
    }
  });

  it('RNF02: o colaborador não entra nas rotas de gestão de equipe', async () => {
    const client = await app.signIn((await person('collaborator')).email);
    const responses = await Promise.all([
      ...[
        '/users',
        '/teams',
        '/teams/options',
        '/teams/directory',
        '/users/options',
        '/invitations',
        '/pending/reservations',
        '/pending/transfers',
        '/pending/manager-requests',
        '/team-transfers',
        '/team-transfers/candidates',
        '/team-manager-requests',
      ].map((path) => client.get(path)),
      ...['/invitations', '/teams', '/team-transfers', '/team-manager-requests'].map((path) =>
        client.post(path, {}),
      ),
    ]);

    expect(new Set(responses.map((r) => r.status))).toEqual(new Set([403]));
  });
});
