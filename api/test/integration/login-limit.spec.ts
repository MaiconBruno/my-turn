import '../helpers/env-login-limits';
import { startApp, type TestApp } from '../helpers/app';

describe('RNF15: limite de login por IP e por conta (arquitetura 6.1)', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startApp();
  });

  afterAll(async () => {
    await app.close();
  });

  const attempt = (email: string, ip: string) =>
    app
      .anonymous()
      .post('/api/auth/login')
      .set('X-Forwarded-For', ip)
      .send({ email, password: 'errada-123' });

  it('barra o mesmo IP que troca de e-mail', async () => {
    for (const name of ['a', 'b', 'c']) {
      await attempt(`${name}@falqon.test`, '203.0.113.1').expect(401);
    }
    await attempt('d@falqon.test', '203.0.113.1').expect(429);
  });

  it('barra a mesma conta atacada de vários IPs', async () => {
    await attempt('alvo@falqon.test', '203.0.113.2').expect(401);
    await attempt('alvo@falqon.test', '203.0.113.3').expect(401);
    await attempt('alvo@falqon.test', '203.0.113.4').expect(429);
  });
});
