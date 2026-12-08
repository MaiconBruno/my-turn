import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import type { PrismaService } from '../prisma/prisma.service';
import { ALLOW_PASSWORD_CHANGE, IS_PUBLIC, ROLES } from './decorators';
import { AccessGuard } from './access.guard';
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
  const request: { user?: unknown; sessionError?: string } = {};
  const reflector = { getAllAndOverride: (key: string) => metadata[key] } as unknown as Reflector;
  const session = new SessionGuard(
    reflector,
    { read: () => Promise.resolve(token) } as unknown as SessionService,
    {
      user: { findUnique: () => Promise.resolve(stored && { ...user, ...stored }) },
    } as unknown as PrismaService,
  );
  const access = new AccessGuard(reflector);
  const context = {
    getHandler: () => null,
    getClass: () => null,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  /** Na aplicação, o limite de requisições roda entre os dois. */
  const run = async () => {
    await session.canActivate(context);
    return access.canActivate(context);
  };
  return { run, identify: () => session.canActivate(context), request };
}

describe('sessão e acesso', () => {
  it('RNF02: libera rota pública sem sessão', async () => {
    await expect(setup({ metadata: { [IS_PUBLIC]: true }, token: null }).run()).resolves.toBe(true);
  });

  it('RNF02: coloca na requisição o usuário lido do banco, sem o hash', async () => {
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
  ])('RNF02: %s: %s', async (code, _caso, options) => {
    await expect(setup(options).run()).rejects.toMatchObject({ code });
  });

  it.each([
    ['sem token', { token: null }],
    ['sessão revogada', { token: { sub: 'u1', sv: 1 } }],
    ['nível insuficiente', { metadata: { [ROLES]: ['admin'] } }],
  ])(
    'arquitetura 6.1: %s só é recusado depois do limite de requisições',
    async (_caso, options) => {
      await expect(setup(options).identify()).resolves.toBe(true);
    },
  );

  it('arquitetura 6.1: sessão recusada não conta como usuário logado', async () => {
    const { identify, request } = setup({ token: { sub: 'u1', sv: 1 } });

    await identify();

    expect(request.user).toBeUndefined();
    expect(request.sessionError).toBe('SESSION_REVOKED');
  });

  it('RNF02: sem sessão identificada, o acesso é negado mesmo sem motivo registrado', () => {
    const access = new AccessGuard({ getAllAndOverride: () => undefined } as unknown as Reflector);
    const context = {
      getHandler: () => null,
      getClass: () => null,
      switchToHttp: () => ({ getRequest: () => ({}) }),
    } as unknown as ExecutionContext;

    expect(() => access.canActivate(context)).toThrow(
      expect.objectContaining({ code: 'NOT_AUTHENTICATED' }) as Error,
    );
  });

  it('RF47: libera a rota de troca com a troca pendente', async () => {
    const { run } = setup({
      metadata: { [ALLOW_PASSWORD_CHANGE]: true },
      stored: { mustChangePassword: true },
    });

    await expect(run()).resolves.toBe(true);
  });
});
