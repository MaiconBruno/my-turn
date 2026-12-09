import { lockMembership } from '../../src/modules/reservations/locking/locks';
import '../helpers/env-limits';
import { PASSWORD, reserve, startApp, statusOf, workday, type TestApp } from '../helpers/app';

type Client = Awaited<ReturnType<TestApp['signIn']>>;
type Body = Record<string, unknown>;

const code = (response: { body: unknown }) => (response.body as Body).code;
const MISSING = '00000000-0000-4000-8000-000000000000';

describe('painel: convites, usuários e equipes', () => {
  let app: TestApp;
  let admin: Client;
  let adminId: string;
  let managerId: string;
  let otherManagerId: string;
  let teamId: string;
  let otherTeamId: string;

  beforeAll(async () => {
    app = await startApp();
    adminId = (await app.user('Ada Admin', 'admin')).id;
    managerId = (await app.user('Marina', 'manager')).id;
    otherManagerId = (await app.user('Otavio', 'manager')).id;
    admin = await app.signIn('ada.admin@falqon.test');
    const create = async (name: string, managers: string[]) =>
      ((await admin.post('/teams', { name, managerIds: managers }).expect(201)).body as Body)
        .id as string;
    teamId = await create('Produto', [managerId]);
    otherTeamId = await create('Operações', [otherManagerId]);
  });

  afterAll(async () => {
    await app.close();
  });

  const lastToken = () => String(app.outbox.at(-1)?.token);
  const accept = (token: string, name = 'Nova Pessoa', password = PASSWORD) =>
    app.anonymous().post(`/api/invitation-links/${token}/accept`).send({ name, password });

  it('RNF02: o painel é só do administrador', async () => {
    const manager = await app.signIn('marina@falqon.test');

    for (const path of ['/users', '/teams', '/invitations', '/resources', '/settings', '/audit']) {
      expect(code(await manager.get(path).expect(403))).toBe('FORBIDDEN_ROLE');
    }
    await app.anonymous().get('/api/users').expect(401);
  });

  it('UC02, UC03, RF04: convida, o link cria a conta na equipe e abre a sessão', async () => {
    const invite = { email: 'nova@falqon.test', role: 'collaborator', teamId };
    const sent = await admin.post('/invitations', invite).expect(201);
    expect(sent.body).toMatchObject({ emailSent: true });
    expect((await admin.get('/invitations').expect(200)).body).toEqual([
      expect.objectContaining({ email: invite.email, teamName: 'Produto', isExpired: false }),
    ]);
    expect(code(await admin.post('/invitations', invite).expect(422))).toBe(
      'INVITATION_ALREADY_ACTIVE',
    );

    const token = lastToken();
    const preview = await app.anonymous().get(`/api/invitation-links/${token}`).expect(200);
    expect(preview.body).toEqual({ email: invite.email, role: 'collaborator' });
    expect(code(await accept(token, 'Nova Pessoa', 'curta').expect(422))).toBe('WEAK_PASSWORD');

    const accepted = await accept(token).expect(200);
    expect(accepted.get('Set-Cookie')?.[0]).toContain('falqon_session=');
    await expect(
      app.db.prisma.user.findUnique({ where: { email: invite.email } }),
    ).resolves.toMatchObject({ teamId, role: 'collaborator' });
    expect(code(await accept(token).expect(404))).toBe('INVITATION_INVALID');
    expect(code(await admin.post('/invitations', invite).expect(422))).toBe(
      'EMAIL_ALREADY_REGISTERED',
    );
  });

  it('RF64: reenviar invalida o link anterior, e cancelar encerra o convite', async () => {
    const invite = { email: 'gerente.novo@falqon.test', role: 'manager', teamId: otherTeamId };
    const first = (await admin.post('/invitations', invite).expect(201)).body as { id: string };
    const oldToken = lastToken();

    const second = (await admin.post(`/invitations/${first.id}/resend`).expect(200)).body as {
      id: string;
    };
    expect(code(await accept(oldToken).expect(404))).toBe('INVITATION_INVALID');
    expect(code(await admin.post(`/invitations/${first.id}/resend`).expect(409))).toBe(
      'INVITATION_ALREADY_DECIDED',
    );
    const newToken = lastToken();
    await accept(newToken, 'Gerente Novo').expect(200);
    await expect(app.db.prisma.teamManager.count({ where: { teamId: otherTeamId } })).resolves.toBe(
      2,
    );
    expect(code(await admin.post(`/invitations/${second.id}/cancel`).expect(409))).toBe(
      'INVITATION_ALREADY_DECIDED',
    );

    const third = (
      await admin.post('/invitations', { email: 'x@falqon.test', role: 'collaborator' }).expect(201)
    ).body as { id: string };
    await admin.post(`/invitations/${third.id}/cancel`).expect(204);
    expect(code(await accept(lastToken()).expect(404))).toBe('INVITATION_INVALID');
    expect(code(await admin.post(`/invitations/${MISSING}/cancel`).expect(404))).toBe(
      'INVITATION_INVALID',
    );
  });

  it('RF63: link vencido pede um novo convite', async () => {
    await admin.post('/invitations', { email: 'tarde@falqon.test', role: 'collaborator' });
    await app.db.prisma.invitation.updateMany({
      where: { email: 'tarde@falqon.test' },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });

    const response = await app.anonymous().get(`/api/invitation-links/${lastToken()}`).expect(422);

    expect(code(response)).toBe('INVITATION_EXPIRED');
  });

  it('fluxos 6, RNF30: falha de SMTP mantém o convite e audita com e-mail mascarado', async () => {
    app.mail.failing = true;
    const response = await admin
      .post('/invitations', { email: 'semcorreio@falqon.test', role: 'collaborator' })
      .expect(201);
    app.mail.failing = false;

    expect(response.body).toMatchObject({ emailSent: false });
    const log = await app.db.prisma.auditLog.findFirstOrThrow({
      where: { action: 'invitation_mail_failed' },
    });
    expect(JSON.stringify(log.details)).not.toContain('semcorreio@');
  });

  it('arquitetura 5.3: convites simultâneos deixam um só ativo', async () => {
    const invite = { email: 'duplo@falqon.test', role: 'collaborator' };

    const responses = await Promise.all([
      admin.post('/invitations', invite),
      admin.post('/invitations', invite),
    ]);

    expect(responses.map((r) => r.status).sort()).toEqual([201, 422]);
    expect(code(await admin.post('/invitations', { ...invite, teamId: MISSING }))).toBe(
      'TEAM_NOT_FOUND',
    );
  });

  it('UC25, UC28, UC06, RF10: o admin cria, renomeia, adiciona, move e remove', async () => {
    const member = await app.user('Caio');
    await admin.patch(`/teams/${teamId}`, { name: '  Produto Digital ' }).expect(204);
    await admin.post(`/teams/${teamId}/members`, { userId: member.id }).expect(204);
    await admin.post(`/teams/${teamId}/members`, { userId: member.id }).expect(204);
    await admin.post(`/teams/${otherTeamId}/members`, { userId: member.id }).expect(204);

    const teams = (await admin.get('/teams').expect(200)).body as {
      name: string;
      members: { id: string }[];
    }[];
    expect(teams.map((t) => t.name)).toContain('Produto Digital');
    expect(teams.find((t) => t.name === 'Operações')?.members.map((m) => m.id)).toContain(
      member.id,
    );
    await expect(
      app.db.prisma.notification.count({ where: { userId: member.id, type: 'team_changed' } }),
    ).resolves.toBe(2);

    await admin.post(`/teams/${otherTeamId}/members/${member.id}/remove`).expect(204);
    expect(
      code(await admin.post(`/teams/${otherTeamId}/members/${member.id}/remove`).expect(404)),
    ).toBe('USER_NOT_FOUND');
  });

  it('RF79, RF56: equipe não fica sem gerente e só gerente gerencia', async () => {
    const member = await app.user('Lia', 'collaborator', teamId);

    expect(code(await admin.put(`/teams/${teamId}/managers`, { managerIds: [] }))).toBe(
      'LAST_TEAM_MANAGER',
    );
    expect(code(await admin.put(`/teams/${teamId}/managers`, { managerIds: [member.id] }))).toBe(
      'NOT_A_MANAGER',
    );
    expect(code(await admin.post('/teams', { name: 'Vazia', managerIds: [] }))).toBe(
      'LAST_TEAM_MANAGER',
    );
    expect(code(await admin.patch(`/users/${managerId}/role`, { role: 'collaborator' }))).toBe(
      'LAST_TEAM_MANAGER',
    );
    await admin
      .put(`/teams/${teamId}/managers`, { managerIds: [managerId, otherManagerId] })
      .expect(204);
    await admin.put(`/teams/${teamId}/managers`, { managerIds: [managerId] }).expect(204);

    expect(code(await admin.patch(`/teams/${MISSING}`, { name: 'x' }))).toBe('TEAM_NOT_FOUND');
    expect(code(await admin.post(`/teams/${teamId}/members`, { userId: MISSING }))).toBe(
      'USER_NOT_FOUND',
    );
    expect(code(await admin.post(`/teams/${teamId}/members`, { userId: managerId }))).toBe(
      'VALIDATION_ERROR',
    );
    expect(code(await admin.patch('/teams/nao-e-id', { name: 'x' }))).toBe('VALIDATION_ERROR');
  });

  it('UC04, UC27, RF07: filtra por equipe, promove e rebaixa', async () => {
    const person = await app.user('Rui', 'collaborator', teamId);

    const filtered = (await admin.get(`/users?teamId=${teamId}`).expect(200)).body as {
      id: string;
    }[];
    expect(filtered.map((u) => u.id)).toEqual(expect.arrayContaining([person.id, managerId]));
    const loose = (await admin.get('/users?teamId=none').expect(200)).body as {
      team: unknown;
    }[];
    expect(loose.every((u) => u.team === null)).toBe(true);
    expect((await admin.get('/users').expect(200)).body).toEqual(
      expect.arrayContaining([expect.objectContaining({ email: 'rui@falqon.test' })]),
    );

    await admin.patch(`/users/${person.id}/role`, { role: 'manager' }).expect(204);
    await admin.patch(`/users/${person.id}/role`, { role: 'manager' }).expect(204);
    await expect(
      app.db.prisma.user.findUnique({ where: { id: person.id } }),
    ).resolves.toMatchObject({ role: 'manager', teamId: null });
    await admin.patch(`/users/${person.id}/role`, { role: 'collaborator' }).expect(204);

    expect(code(await admin.patch(`/users/${adminId}/role`, { role: 'manager' }))).toBe(
      'CANNOT_ACT_ON_SELF',
    );
    expect(code(await admin.patch(`/users/${MISSING}/role`, { role: 'manager' }))).toBe(
      'USER_NOT_FOUND',
    );
  });

  it('UC05, RF08: bloqueia cancelando as futuras e tirando as participações', async () => {
    const target = await app.user('Bloqueado');
    const host = await app.user('Anfitrião');
    const room = await app.db.prisma.resource.create({
      data: { name: 'Sala A', category: 'room', location: '1', capacity: 8, bookingMode: 'hourly' },
    });
    const own = await reserve(app, {
      resourceId: room.id,
      ownerId: target.id,
      startAt: workday(3, '09:00'),
      endAt: workday(3, '10:00'),
    });
    const guest = await reserve(app, {
      resourceId: room.id,
      ownerId: host.id,
      participants: [target.id],
      startAt: workday(4, '09:00'),
      endAt: workday(4, '10:00'),
    });

    const preview = await admin.get(`/users/${target.id}/block-preview`).expect(200);
    expect(preview.body).toEqual([
      expect.objectContaining({ reservationId: own.id, effect: 'cancel' }),
      expect.objectContaining({ reservationId: guest.id, effect: 'leave' }),
    ]);
    await admin.post(`/users/${target.id}/block`).expect(200);

    await expect(statusOf(app, own.id)).resolves.toBe('canceled');
    await expect(statusOf(app, guest.id)).resolves.toBe('confirmed');
    await expect(
      app.db.prisma.reservationParticipant.count({
        where: { userId: target.id, leftAt: null },
      }),
    ).resolves.toBe(0);
    expect(code(await admin.post(`/users/${target.id}/block`))).toBe('USER_ALREADY_BLOCKED');
    await admin.post(`/users/${target.id}/unblock`).expect(204);
    await admin.post(`/users/${target.id}/unblock`).expect(204);
  });

  it('UC34, RF81: anonimiza sem volta, apagando nome e e-mail', async () => {
    await admin
      .post('/invitations', { email: 'sai@falqon.test', role: 'collaborator', teamId })
      .expect(201);
    await accept(lastToken(), 'Quem Sai').expect(200);
    const person = await app.db.prisma.user.findUniqueOrThrow({
      where: { email: 'sai@falqon.test' },
    });

    await admin.get(`/users/${person.id}/anonymize-preview`).expect(200);
    await admin.post(`/users/${person.id}/anonymize`).expect(200);

    await expect(
      app.db.prisma.user.findUnique({ where: { id: person.id } }),
    ).resolves.toMatchObject({ name: 'Usuário removido', isBlocked: true, teamId: null });
    await expect(
      app.db.prisma.invitation.count({ where: { email: 'sai@falqon.test' } }),
    ).resolves.toBe(0);
    expect(code(await admin.post(`/users/${person.id}/block`))).toBe('USER_ALREADY_ANONYMIZED');
    expect(code(await admin.post(`/teams/${teamId}/members`, { userId: person.id }))).toBe(
      'USER_ALREADY_ANONYMIZED',
    );
  });

  it('UC34, RF81: anonimizar cancela os convites que a pessoa enviou e ninguém aceitou', async () => {
    const inviter = await app.user('Admin Que Sai', 'admin');
    const other = await app.signIn('admin.que.sai@falqon.test');
    await other
      .post('/invitations', { email: 'orfao@falqon.test', role: 'collaborator' })
      .expect(201);
    const token = lastToken();
    await other
      .post('/invitations', { email: 'aceitou@falqon.test', role: 'collaborator' })
      .expect(201);
    await accept(lastToken(), 'Já Aceitou').expect(200);

    await admin.post(`/users/${inviter.id}/anonymize`).expect(200);

    await expect(
      app.db.prisma.invitation.findFirstOrThrow({ where: { email: 'aceitou@falqon.test' } }),
    ).resolves.toMatchObject({ canceledAt: null });

    expect(code(await accept(token, 'Órfão'))).toBe('INVITATION_INVALID');
    const invitation = await app.db.prisma.invitation.findFirstOrThrow({
      where: { email: 'orfao@falqon.test' },
    });
    expect(invitation.canceledAt).not.toBeNull();
    await expect(
      app.db.prisma.auditLog.count({
        where: { action: 'invitation_canceled', entityId: invitation.id },
      }),
    ).resolves.toBe(1);
  });

  it('UC34, RF81: convite pedido durante a anonimização de quem convida não fica aberto', async () => {
    const inviter = await app.user('Admin De Partida', 'admin');
    const other = await app.signIn('admin.de.partida@falqon.test');
    let request: Promise<{ status: number }> | undefined;

    // Segura a trava como a anonimização faz, dispara o convite e só então conclui a saída.
    await app.db.prisma.$transaction(async (tx) => {
      await lockMembership(tx);
      request = other
        .post('/invitations', { email: 'corrida@falqon.test', role: 'collaborator' })
        .then((response) => response);
      await new Promise((resolve) => setTimeout(resolve, 500));
      await tx.user.update({
        where: { id: inviter.id },
        data: { isBlocked: true, anonymizedAt: new Date() },
      });
    });

    expect((await request)?.status).toBe(403);
    await expect(
      app.db.prisma.invitation.count({ where: { email: 'corrida@falqon.test' } }),
    ).resolves.toBe(0);
  });
});
