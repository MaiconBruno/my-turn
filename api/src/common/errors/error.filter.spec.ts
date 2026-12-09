import {
  type ArgumentsHost,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import type { AuditService } from '../../modules/audit/audit.service';
import type { JsonLogger } from '../logging/json-logger';
import { BusinessRuleError, ForeignOriginError } from './business-rule.error';
import { ErrorFilter } from './error.filter';

function setup(path = '/api/x') {
  const audit = { record: jest.fn().mockResolvedValue(undefined) };
  const logger = { warn: jest.fn(), error: jest.fn() };
  const response = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const headers = { origin: 'http://joana@empresa.com' };
  const request = { method: 'POST', path, headers, user: { id: 'u1' } };
  const host = {
    switchToHttp: () => ({ getRequest: () => request, getResponse: () => response }),
  } as unknown as ArgumentsHost;
  const filter = new ErrorFilter(audit as unknown as AuditService, logger as unknown as JsonLogger);
  return { filter, host, audit, logger, response };
}

describe('ErrorFilter', () => {
  it('RF77: recusa por regra vai para a auditoria com o code', async () => {
    const { filter, host, audit, response } = setup();

    await filter.catch(new BusinessRuleError('FORBIDDEN_ROLE'), host);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(response.json).toHaveBeenCalledWith({
      code: 'FORBIDDEN_ROLE',
      message: 'Você não tem permissão para esta ação.',
      details: undefined,
    });
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'refusal', action: 'FORBIDDEN_ROLE', actorId: 'u1' }),
    );
  });

  it.each([
    ['/api/auth/change-required-password', 'users'],
    ['/api/users/u2/block', 'users'],
    ['/api/teams', 'teams'],
    ['/api/team-transfers', 'teams'],
    ['/api/team-manager-requests', 'teams'],
    ['/api/resources/r1', 'resources'],
    ['/api/reservations', 'reservations'],
    ['/api/settings', 'settings'],
    ['/api/x', 'users'],
  ])('RF45: a recusa em %s é gravada na área %s', async (path, area) => {
    const { filter, host, audit } = setup(path);

    await filter.catch(new BusinessRuleError('FORBIDDEN_ROLE'), host);

    expect(audit.record).toHaveBeenCalledWith(expect.objectContaining({ area }));
  });

  it.each(['INVALID_CREDENTIALS', 'VALIDATION_ERROR'] as const)(
    'RF77: %s não é registrado',
    async (code) => {
      const { filter, host, audit } = setup();

      await filter.catch(new BusinessRuleError(code), host);

      expect(audit.record).not.toHaveBeenCalled();
    },
  );

  it('arquitetura 6.1: limite excedido responde 429, sem auditoria e sem log duplicado', async () => {
    const { filter, host, audit, logger, response } = setup();

    await filter.catch(new ThrottlerException(), host);

    expect(response.status).toHaveBeenCalledWith(429);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ code: 'RATE_LIMITED' }));
    expect(logger.warn).not.toHaveBeenCalled();
    expect(audit.record).not.toHaveBeenCalled();
  });

  it('RNF30: recusa de origem fica só no log técnico, com o e-mail mascarado', async () => {
    const { filter, host, audit, logger, response } = setup('/api/x/joana@empresa.com');

    await filter.catch(new ForeignOriginError(), host);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ code: 'FORBIDDEN_ROLE' }));
    expect(logger.warn).toHaveBeenCalledWith(
      {
        message: 'foreign origin refused',
        path: '/api/x/jo***@empresa.com',
        origin: 'http://jo***@empresa.com',
      },
      'ErrorFilter',
    );
    expect(audit.record).not.toHaveBeenCalled();
  });

  it('RNF16: mantém o status dos erros 4xx do framework', async () => {
    const { filter, host, response } = setup();

    await filter.catch(new NotFoundException(), host);

    expect(response.status).toHaveBeenCalledWith(404);
  });

  it.each([new Error('falha de joana@empresa.com'), 'falha de joana@empresa.com'])(
    'RNF29, RNF30: erro técnico responde genérico e grava o e-mail mascarado',
    async (failure) => {
      const { filter, host, audit, logger, response } = setup();

      await filter.catch(failure, host);

      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith(
        expect.objectContaining({ code: 'INTERNAL_ERROR' }),
      );
      expect(logger.error).toHaveBeenCalledWith(
        'falha de jo***@empresa.com',
        expect.any(String),
        'Error',
      );
      expect(audit.record).toHaveBeenCalledWith(
        expect.objectContaining({
          details: expect.objectContaining({ summary: 'falha de jo***@empresa.com' }) as unknown,
        }),
      );
    },
  );

  it('RNF29: responde mesmo com a auditoria fora do ar', async () => {
    const { filter, host, audit, logger, response } = setup();
    audit.record.mockRejectedValue(new Error('sem banco'));

    await filter.catch(new InternalServerErrorException(), host);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(logger.error).toHaveBeenCalledTimes(2);
  });
});
