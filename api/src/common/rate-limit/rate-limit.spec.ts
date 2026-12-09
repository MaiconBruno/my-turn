import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { ThrottlerGuard, type ThrottlerRequest } from '@nestjs/throttler';
import type { AppConfigService } from '../../config/types';
import { RateLimit, RATE_LIMIT, RateLimitGuard } from './rate-limit';

const values: Record<string, number> = {
  THROTTLE_LOGIN_LIMIT: 5,
  THROTTLE_LOGIN_TTL_SECONDS: 900,
  THROTTLE_AUTHENTICATED_LIMIT: 120,
  THROTTLE_AUTHENTICATED_TTL_SECONDS: 60,
  THROTTLE_PUBLIC_LIMIT: 30,
  THROTTLE_PUBLIC_TTL_SECONDS: 60,
  THROTTLE_TOKEN_LIMIT: 10,
  THROTTLE_TOKEN_TTL_SECONDS: 900,
  THROTTLE_INVITATION_LIMIT: 20,
  THROTTLE_INVITATION_TTL_SECONDS: 3600,
};

async function ruleFor(profile: string | undefined, request: object) {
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
  );
  const context = {
    getHandler: () => null,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;

  await (guard as unknown as { handleRequest: (r: object) => Promise<boolean> }).handleRequest({
    context,
  });

  const [sent] = parent.mock.calls.at(-1) as [ThrottlerRequest];
  const tracker = await sent.getTracker({}, context);
  return [sent.limit, sent.ttl, tracker];
}

describe('limite de requisições (arquitetura 6.1)', () => {
  it.each([
    ['token', { ip: '10.0.0.2', user: { id: 'u1' } }, [10, 900_000, '10.0.0.2']],
    ['invitation', { ip: '10.0.0.2', user: { id: 'u1' } }, [20, 3_600_000, 'u1']],
    ['invitation', { ip: '10.0.0.2' }, [20, 3_600_000, '10.0.0.2']],
  ])('UC02, UC03: limite próprio de %s', async (profile, request, rule) => {
    await expect(ruleFor(profile, request)).resolves.toEqual(rule);
  });

  it('UC01: login: 5 a cada 15 min por IP + e-mail', async () => {
    await expect(
      ruleFor('login', { ip: '10.0.0.1', body: { email: ' Ana@Falqon.test ' } }),
    ).resolves.toEqual([5, 900_000, '10.0.0.1:ana@falqon.test']);
  });

  it('UC01: login sem corpo ainda é limitado', async () => {
    await expect(ruleFor('login', { ip: '10.0.0.1' })).resolves.toEqual([
      5,
      900_000,
      '10.0.0.1:undefined',
    ]);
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
