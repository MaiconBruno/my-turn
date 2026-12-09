import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { ThrottlerException, ThrottlerGuard, type ThrottlerRequest } from '@nestjs/throttler';
import type { AppConfigService } from '../../config/types';
import type { JsonLogger } from '../logging/json-logger';
import { RateLimit, RATE_LIMIT, RateLimitGuard } from './rate-limit';

const values: Record<string, number> = {
  THROTTLE_LOGIN_LIMIT: 5,
  THROTTLE_LOGIN_TTL_SECONDS: 900,
  THROTTLE_LOGIN_IP_LIMIT: 100,
  THROTTLE_LOGIN_EMAIL_LIMIT: 20,
  THROTTLE_FORGOT_PASSWORD_LIMIT: 3,
  THROTTLE_FORGOT_PASSWORD_TTL_SECONDS: 3600,
  THROTTLE_AUTHENTICATED_LIMIT: 120,
  THROTTLE_AUTHENTICATED_TTL_SECONDS: 60,
  THROTTLE_PUBLIC_LIMIT: 30,
  THROTTLE_PUBLIC_TTL_SECONDS: 60,
  THROTTLE_TOKEN_LIMIT: 10,
  THROTTLE_TOKEN_TTL_SECONDS: 900,
  THROTTLE_INVITATION_LIMIT: 20,
  THROTTLE_INVITATION_TTL_SECONDS: 3600,
};

async function rulesFor(profile: string | undefined, request: object) {
  const parent = jest
    .spyOn(
      ThrottlerGuard.prototype as unknown as {
        handleRequest: (r: ThrottlerRequest) => Promise<boolean>;
      },
      'handleRequest',
    )
    .mockResolvedValue(true);
  const guard = new RateLimitGuard(
    [],
    {} as never,
    { get: () => profile } as unknown as Reflector,
    { get: (key: string) => values[key] } as unknown as AppConfigService,
    { warn: jest.fn() } as unknown as JsonLogger,
  );
  const context = {
    getHandler: () => null,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;

  await (guard as unknown as { handleRequest: (r: object) => Promise<boolean> }).handleRequest({
    context,
  });

  const calls = parent.mock.calls as unknown as [ThrottlerRequest][];
  const rules = await Promise.all(
    calls.map(async ([sent]) => [sent.limit, sent.ttl, await sent.getTracker({}, context)]),
  );
  parent.mockRestore();
  return rules;
}

const ruleFor = async (profile: string | undefined, request: object) => {
  const [first, ...rest] = await rulesFor(profile, request);
  expect(rest).toEqual([]);
  return first;
};

describe('limite de requisições (arquitetura 6.1)', () => {
  it.each([
    ['token', { ip: '10.0.0.2', user: { id: 'u1' } }, [10, 900_000, '10.0.0.2']],
    ['invitation', { ip: '10.0.0.2', user: { id: 'u1' } }, [20, 3_600_000, 'u1']],
    ['invitation', { ip: '10.0.0.2' }, [20, 3_600_000, '10.0.0.2']],
  ])('UC02, UC03: limite próprio de %s', async (profile, request, rule) => {
    await expect(ruleFor(profile, request)).resolves.toEqual(rule);
  });

  it('UC01: login: conta por IP + e-mail, por IP e por e-mail', async () => {
    await expect(
      rulesFor('login', { ip: '10.0.0.1', body: { email: ' Ana@Falqon.test ' } }),
    ).resolves.toEqual([
      [5, 900_000, '10.0.0.1:ana@falqon.test'],
      [100, 900_000, 'ip:10.0.0.1'],
      [20, 900_000, 'email:ana@falqon.test'],
    ]);
  });

  it('UC01: login sem corpo ainda é limitado', async () => {
    await expect(rulesFor('login', { ip: '10.0.0.1' })).resolves.toHaveLength(3);
  });

  it('UC24: esqueci a senha: 3 por hora por IP + e-mail', async () => {
    await expect(
      ruleFor('forgot-password', { ip: '10.0.0.1', body: { email: 'Ana@Falqon.test' } }),
    ).resolves.toEqual([3, 3_600_000, '10.0.0.1:ana@falqon.test']);
  });

  it('arquitetura 6.1: com sessão: 120 por minuto por usuário', async () => {
    await expect(ruleFor(undefined, { ip: '1', user: { id: 'u1' } })).resolves.toEqual([
      120,
      60_000,
      'u1',
    ]);
  });

  it('arquitetura 6.1: sem sessão: 30 por minuto por IP', async () => {
    await expect(ruleFor(undefined, { ip: '10.0.0.2' })).resolves.toEqual([30, 60_000, '10.0.0.2']);
  });

  it('arquitetura 6.1: marca a rota com o perfil de limite', () => {
    class Alvo {}
    RateLimit('login')(Alvo);

    expect(Reflect.getMetadata(RATE_LIMIT, Alvo)).toBe('login');
  });
});

describe('registro do limite excedido (UC01, RNF29, RNF30)', () => {
  type Parent = { handleRequest: (r: ThrottlerRequest) => Promise<boolean> };

  /** Monta o guard com o contador de número `failAt` (1, 2, ...) estourando, ou com `error`. */
  function setup(profile: string | undefined, request: object, failAt: number, error?: Error) {
    let calls = 0;
    const parent = jest
      .spyOn(ThrottlerGuard.prototype as unknown as Parent, 'handleRequest')
      .mockImplementation(() => {
        calls += 1;
        return calls === failAt
          ? Promise.reject(error ?? new ThrottlerException())
          : Promise.resolve(true);
      });
    const warn = jest.fn();
    const guard = new RateLimitGuard(
      [],
      {} as never,
      { get: () => profile } as unknown as Reflector,
      { get: (key: string) => values[key] } as unknown as AppConfigService,
      { warn } as unknown as JsonLogger,
    );
    const context = {
      getHandler: () => null,
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;
    const run = () =>
      (guard as unknown as { handleRequest: (r: object) => Promise<boolean> }).handleRequest({
        context,
      });
    return { run, warn, parent, evaluated: () => calls };
  }

  afterEach(() => jest.restoreAllMocks());

  it.each([
    [1, 'ip+email', 5],
    [2, 'ip', 100],
    [3, 'email', 20],
  ])(
    'UC01: o contador %i do login estourou: registra o escopo %s com limite %i e para ali',
    async (failAt, scope, limit) => {
      const request = { ip: '10.0.0.9', body: { email: 'Joana@Empresa.com', password: 'segredo' } };
      const { run, warn, evaluated } = setup('login', request, failAt);

      await expect(run()).rejects.toThrow(ThrottlerException);

      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(
        {
          message: 'rate limit exceeded',
          profile: 'login',
          scope,
          limit,
          seconds: 900,
          ip: '10.0.0.9',
          email: 'jo***@empresa.com',
        },
        'RateLimit',
      );
      expect(JSON.stringify(warn.mock.calls)).not.toContain('segredo');
      expect(evaluated()).toBe(failAt);
    },
  );

  it('arquitetura 6.1: rota sem escopo próprio registra `default`, sem e-mail quando não há corpo', async () => {
    const { run, warn } = setup('token', { ip: '10.0.0.2' }, 1);

    await expect(run()).rejects.toThrow(ThrottlerException);

    expect(warn).toHaveBeenCalledWith(
      {
        message: 'rate limit exceeded',
        profile: 'token',
        scope: 'default',
        limit: 10,
        seconds: 900,
        ip: '10.0.0.2',
        email: undefined,
      },
      'RateLimit',
    );
  });

  it.each([
    ['minhasenha@x', '***'],
    ['senha-digitada-no-lugar-errado', '***'],
    ['  Ana@Empresa.com ', 'an***@empresa.com'],
  ])('RNF30, RNF31: o campo e-mail %j vai ao log como %s', async (typed, logged) => {
    const { run, warn } = setup('login', { ip: '10.0.0.9', body: { email: typed } }, 1);

    await expect(run()).rejects.toThrow(ThrottlerException);

    expect(warn).toHaveBeenCalledWith(expect.objectContaining({ email: logged }), 'RateLimit');
  });

  it('RNF30: e-mail que não é texto não vai ao log', async () => {
    const { run, warn } = setup('login', { ip: '10.0.0.9', body: { email: { a: 1 } } }, 1);

    await expect(run()).rejects.toThrow(ThrottlerException);

    expect(warn).toHaveBeenCalledWith(expect.objectContaining({ email: undefined }), 'RateLimit');
  });

  it('arquitetura 6.1: erro que não é de limite passa adiante, sem registro', async () => {
    const failure = new Error('storage fora do ar');
    const { run, warn } = setup('login', { ip: '10.0.0.9', body: {} }, 1, failure);

    await expect(run()).rejects.toBe(failure);

    expect(warn).not.toHaveBeenCalled();
  });

  it('arquitetura 6.1: nenhum contador estourou, nada é registrado e o pedido passa', async () => {
    const { run, warn, evaluated } = setup('login', { ip: '10.0.0.9', body: {} }, 99);

    await expect(run()).resolves.toBe(true);

    expect(warn).not.toHaveBeenCalled();
    expect(evaluated()).toBe(3);
  });
});
