import '../helpers/env-limits';
import { PASSWORD, startApp, type TestApp } from '../helpers/app';

describe('Conta própria: redefinição de senha e perfil', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startApp();
  });

  afterAll(async () => {
    await app.close();
  });

  const login = (email: string, password: string) =>
    app.anonymous().post('/api/auth/login').send({ email, password });

  it('UC24: o link vale uma vez, o pedido novo derruba o anterior e a senha muda', async () => {
    const user = await app.user('Rita Reset');
    const session = await app.signIn(user.email);

    await app.anonymous().post('/api/auth/forgot-password').send({ email: user.email }).expect(204);
    await app.anonymous().post('/api/auth/forgot-password').send({ email: user.email }).expect(204);
    const [first = '', second = ''] = app.outbox
      .filter((mail) => mail.to === user.email)
      .map((mail) => mail.token);

    await app.anonymous().get(`/api/auth/reset-password/${first}`).expect(404);
    await app.anonymous().get(`/api/auth/reset-password/${second}`).expect(204);
    await app
      .anonymous()
      .post(`/api/auth/reset-password/${second}`)
      .send({ newPassword: 'Senha-nova-2' })
      .expect(204);
    await app
      .anonymous()
      .post(`/api/auth/reset-password/${second}`)
      .send({ newPassword: 'Senha-outra-3' })
      .expect(404);

    await session.get('/auth/me').expect(401);
    await login(user.email, PASSWORD).expect(401);
    await login(user.email, 'Senha-nova-2').expect(200);
  });

  it('RF48: e-mail desconhecido recebe a mesma resposta e nenhum envio', async () => {
    const sent = app.outbox.length;

    await app
      .anonymous()
      .post('/api/auth/forgot-password')
      .send({ email: 'ninguem@falqon.test' })
      .expect(204);

    expect(app.outbox).toHaveLength(sent);
  });

  it('UC33, RNF26: troca nome e senha; só a sessão que trocou continua', async () => {
    const user = await app.user('Paulo Perfil');
    const mine = await app.signIn(user.email);
    const other = await app.signIn(user.email);

    await mine.patch('/profile', { name: 'Paulo Silva' }).expect(204);
    await mine
      .post('/profile/password', { currentPassword: 'errada-123', newPassword: 'Senha-nova-2' })
      .expect(422);
    const changed = await mine
      .post('/profile/password', { currentPassword: PASSWORD, newPassword: 'Senha-nova-2' })
      .expect(204);

    await other.get('/auth/me').expect(401);
    expect(String(changed.headers['set-cookie'])).toContain('falqon_session=');
    const again = await login(user.email, 'Senha-nova-2').expect(200);
    expect(again.body).toMatchObject({ name: 'Paulo Silva' });
  });

  it('RF13, UC09: só quem mudou de equipe confirma no popup; os demais só recebem o aviso', async () => {
    const colleague = await app.user('Clara Colega');
    const moved = { userId: 'outra-pessoa' };
    await app.db.prisma.notification.create({
      data: { userId: colleague.id, type: 'team_changed', message: 'Aviso', payload: moved },
    });
    const session = await app.signIn(colleague.email);

    const before = await session.get('/notifications/summary').expect(200);
    expect(before.body).toEqual({ unread: 1, teamChange: null });
    await session.post('/notifications/read-all').expect(204);
    const after = await session.get('/notifications/summary').expect(200);
    expect(after.body).toEqual({ unread: 0, teamChange: null });
  });

  it('RNF31: a recusa na redefinição entra na auditoria sem o token', async () => {
    const user = await app.user('Tito Token');
    await app.anonymous().post('/api/auth/forgot-password').send({ email: user.email }).expect(204);
    const token = app.outbox.filter((mail) => mail.to === user.email).at(-1)?.token ?? '';

    await app
      .anonymous()
      .post(`/api/auth/reset-password/${token}`)
      .send({ newPassword: PASSWORD })
      .expect(422);

    const logs = await app.db.prisma.auditLog.findMany();
    expect(JSON.stringify(logs)).not.toContain(token);
  });
});
