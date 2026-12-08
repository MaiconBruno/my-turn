import '../helpers/env';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { setupApp } from '../../src/app.setup';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import type { EnvironmentVariables } from '../../src/config/env.validation';
import { hashPassword } from '../../src/modules/auth/password';
import { createTestDatabase, type TestDatabase } from '../helpers/database';

describe('acesso pela API', () => {
  let db: TestDatabase;
  let app: NestExpressApplication;
  const email = 'admin@falqon.test';

  beforeAll(async () => {
    db = await createTestDatabase();
    await db.prisma.user.create({
      data: {
        name: 'Admin',
        email,
        role: 'admin',
        mustChangePassword: true,
        passwordHash: await hashPassword('Provisoria1'),
      },
    });
    const config = new ConfigService<EnvironmentVariables, true>({ DATABASE_URL: db.url });
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(new PrismaService(config))
      .compile();
    app = module.createNestApplication<NestExpressApplication>({ logger: false });
    setupApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await db.drop();
  });

  const server = () => app.getHttpServer();
  const login = (password: string, address = email) =>
    request(server()).post('/api/auth/login').send({ email: address, password });
  const cookieOf = (response: request.Response) => String(response.get('Set-Cookie')?.[0]);
  const bodyOf = (response: request.Response) => response.body as Record<string, unknown>;

  it('RNF02: sem sessão, a rota protegida responde 401', async () => {
    const response = await request(server()).get('/api/auth/me').expect(401);

    expect(bodyOf(response).code).toBe('NOT_AUTHENTICATED');
  });

  it('UC01, RF47: entra, troca a senha obrigatória e a sessão antiga cai', async () => {
    const first = await login('Provisoria1').expect(200);
    expect(first.body).toMatchObject({ role: 'admin', mustChangePassword: true });
    expect(cookieOf(first)).toContain('HttpOnly');

    const changed = await request(server())
      .post('/api/auth/change-required-password')
      .set('Cookie', cookieOf(first))
      .send({ newPassword: 'NovaSenha1' })
      .expect(200);
    expect(bodyOf(changed).mustChangePassword).toBe(false);

    const old = await request(server())
      .get('/api/auth/me')
      .set('Cookie', cookieOf(first))
      .expect(401);
    expect(bodyOf(old).code).toBe('SESSION_REVOKED');
    await request(server()).get('/api/auth/me').set('Cookie', cookieOf(changed)).expect(200);
    await login('Provisoria1').expect(401);
    await expect(db.prisma.auditLog.count({ where: { action: 'password_changed' } })).resolves.toBe(
      1,
    );
  });

  it('RNF16: pedido inválido responde no formato do catálogo', async () => {
    const response = await login('x', 'nao-e-email').expect(422);

    expect(response.body).toMatchObject({
      code: 'VALIDATION_ERROR',
      details: { fields: ['email'] },
    });
  });

  it('RNF29: surrogate isolado no login não vira erro técnico', async () => {
    const password = await login('\ud800', 'surrogate@falqon.test').expect(401);
    expect(bodyOf(password).code).toBe('INVALID_CREDENTIALS');

    const address = await login('x', '\ud800@falqon.test').expect(422);
    expect(address.body).toMatchObject({
      code: 'VALIDATION_ERROR',
      details: { fields: ['email'] },
    });
    await expect(db.prisma.auditLog.count({ where: { type: 'error' } })).resolves.toBe(0);
  });

  it('UC01: sair limpa o cookie', async () => {
    const response = await request(server()).post('/api/auth/logout').expect(204);

    expect(cookieOf(response)).toContain('falqon_session=;');
  });

  it.each(['login', 'logout'])('RNF02: recusa %s vindo de outro site', async (route) => {
    const audited = await db.prisma.auditLog.count();

    const response = await request(server())
      .post(`/api/auth/${route}`)
      .set('Sec-Fetch-Site', 'cross-site')
      .send({ email, password: 'NovaSenha1' })
      .expect(403);

    expect(bodyOf(response).code).toBe('FORBIDDEN_ROLE');
    expect(response.get('Set-Cookie')).toBeUndefined();
    await expect(db.prisma.auditLog.count()).resolves.toBe(audited);
  });

  it('RF47: duas trocas ao mesmo tempo, uma vale e a outra não vira erro técnico', async () => {
    const address = 'dupla@falqon.test';
    await db.prisma.user.create({
      data: {
        name: 'Dupla',
        email: address,
        role: 'collaborator',
        mustChangePassword: true,
        passwordHash: await hashPassword('Provisoria1'),
      },
    });
    const cookie = cookieOf(await login('Provisoria1', address).expect(200));
    const change = (newPassword: string) =>
      request(server())
        .post('/api/auth/change-required-password')
        .set('Cookie', cookie)
        .send({ newPassword });

    const responses = await Promise.all([change('NovaSenha1'), change('NovaSenha2')]);

    expect(responses.map((response) => response.status).sort()).toEqual([200, 401]);
  });

  it('arquitetura 6.1: recusas por falta de sessão também são limitadas por IP', async () => {
    const anonymous = () =>
      request(server()).get('/api/auth/me').set('X-Forwarded-For', '203.0.113.7');
    for (let attempt = 0; attempt < 30; attempt += 1) {
      await anonymous().expect(401);
    }

    const blocked = await anonymous().expect(429);
    expect(bodyOf(blocked).code).toBe('RATE_LIMITED');
  });

  it('arquitetura 6.1: a sexta tentativa de login responde 429 com Retry-After', async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await login('Errada123', 'outra@falqon.test').expect(401);
    }

    const blocked = await login('Errada123', 'outra@falqon.test').expect(429);
    expect(bodyOf(blocked).code).toBe('RATE_LIMITED');
    expect(blocked.get('Retry-After')).toBeDefined();
  });
});
