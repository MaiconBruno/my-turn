import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import type { PrismaService } from '../prisma/prisma.service';
import { ALLOW_PASSWORD_CHANGE, IS_PUBLIC, ROLES } from './decorators';
import { SessionGuard } from './session.guard';
import type { SessionService } from './session.service';

const user = {
  id: 'u1',
  name: 'Ana',
  email: 'ana@falqon.test',
  role: 'collaborator',
  isBlocked: false,
  mustChangePassword: false,
  sessionVersion: 2,
  anonymizedAt: null as Date | null,
};

function setup(options: {
  metadata?: Record<string, unknown>;
  token?: { sub: string; sv: number } | null;
  stored?: Partial<typeof user> | null;
}) {
  const { metadata = {}, token = { sub: 'u1', sv: 2 }, stored = {} } = options;
  const request: { user?: unknown } = {};
  const guard = new SessionGuard(
    { getAllAndOverride: (key: string) => metadata[key] } as unknown as Reflector,
    { read: () => Promise.resolve(token) } as unknown as SessionService,
    {
      user: { findUnique: () => Promise.resolve(stored && { ...user, ...stored }) },
    } as unknown as PrismaService,
  );
  const context = {
    getHandler: () => null,
    getClass: () => null,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  return { run: () => guard.canActivate(context), request };
}

describe('SessionGuard', () => {
  it('libera rota pública sem sessão', async () => {
    await expect(setup({ metadata: { [IS_PUBLIC]: true }, token: null }).run()).resolves.toBe(true);
  });

  it('coloca na requisição o usuário lido do banco, sem o hash', async () => {
    const { run, request } = setup({});

    await expect(run()).resolves.toBe(true);
    expect(request.user).toEqual({
      id: 'u1',
      name: 'Ana',
      email: 'ana@falqon.test',
      role: 'collaborator',
      isBlocked: false,
      mustChangePassword: false,
    });
  });

  it.each([
    ['NOT_AUTHENTICATED', 'sem token', { token: null }],
    ['NOT_AUTHENTICATED', 'usuário inexistente', { stored: null }],
    ['USER_ANONYMIZED', 'anonimizado (RF81)', { stored: { anonymizedAt: new Date() } }],
    ['SESSION_REVOKED', 'senha trocada depois do login', { token: { sub: 'u1', sv: 1 } }],
    ['PASSWORD_CHANGE_REQUIRED', 'troca pendente (RF47)', { stored: { mustChangePassword: true } }],
    ['FORBIDDEN_ROLE', 'nível insuficiente (RNF02)', { metadata: { [ROLES]: ['admin'] } }],
  ])('%s: %s', async (code, _caso, options) => {
    await expect(setup(options).run()).rejects.toMatchObject({ code });
  });

  it('RF47: libera a rota de troca com a troca pendente', async () => {
    const { run } = setup({
      metadata: { [ALLOW_PASSWORD_CHANGE]: true },
      stored: { mustChangePassword: true },
    });

    await expect(run()).resolves.toBe(true);
  });
});
