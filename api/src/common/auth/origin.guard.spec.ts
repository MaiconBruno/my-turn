import type { ExecutionContext } from '@nestjs/common';
import type { AppConfigService } from '../../config/types';
import { OriginGuard } from './origin.guard';

const guard = new OriginGuard({
  get: () => 'http://localhost:47080',
} as unknown as AppConfigService);

const run = (method: string, headers: Record<string, string>) =>
  guard.canActivate({
    switchToHttp: () => ({ getRequest: () => ({ method, headers }) }),
  } as unknown as ExecutionContext);

describe('origem das escritas (ADR 0006)', () => {
  it.each([
    ['GET de outro site', 'GET', { 'sec-fetch-site': 'cross-site' }],
    ['POST da própria origem', 'POST', { 'sec-fetch-site': 'same-origin' }],
    ['POST iniciado pela pessoa', 'POST', { 'sec-fetch-site': 'none' }],
    ['POST com a origem do front', 'POST', { origin: 'http://localhost:47080' }],
    ['POST de cliente que não é navegador', 'POST', {}],
  ])('RNF02: aceita %s', (_caso, method, headers) => {
    expect(run(method, headers)).toBe(true);
  });

  it.each([
    ['de outro site', { 'sec-fetch-site': 'cross-site' }],
    ['de outro subdomínio ou porta', { 'sec-fetch-site': 'same-site' }],
    ['com outra origem e sem Sec-Fetch-Site', { origin: 'http://outro.test' }],
    ['com origem opaca', { origin: 'null' }],
  ])('RNF02: recusa POST %s', (_caso, headers) => {
    expect(() => run('POST', headers as Record<string, string>)).toThrow(
      expect.objectContaining({ code: 'FORBIDDEN_ROLE' }) as Error,
    );
  });
});
