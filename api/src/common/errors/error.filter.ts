import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Injectable,
} from '@nestjs/common';
import type { AuditArea } from '@prisma/client';
import { ThrottlerException } from '@nestjs/throttler';
import type { Response } from 'express';
import { AuditService } from '../../modules/audit/audit.service';
import type { AuthenticatedRequest } from '../auth/types';
import { JsonLogger } from '../logging/json-logger';
import { maskEmailsIn } from '../privacy/mask-email';
import { redactPath } from '../privacy/redact-path';
import { BusinessRuleError, ForeignOriginError } from './business-rule.error';
import { ERROR_CATALOG } from './catalog';

/** Recusas por regra ou permissão vão para a auditoria (arquitetura 5.6). */
const REFUSAL_STATUSES = new Set([403, 409, 422]);

/** Grupos de rotas (arquitetura 4.2) fora da área de usuários, para o filtro da RF45. */
const ROUTE_AREAS: Record<string, AuditArea> = {
  teams: 'teams',
  'team-transfers': 'teams',
  'team-manager-requests': 'teams',
  resources: 'resources',
  reservations: 'reservations',
  settings: 'settings',
};

const auditArea = (path: string): AuditArea => ROUTE_AREAS[String(path.split('/')[2])] ?? 'users';

/**
 * Devolve todo erro no formato `{ code, message, details? }` e registra, fora da transação já
 * desfeita, as recusas e os erros técnicos (RF77, RNF29, RNF30).
 */
@Catch()
@Injectable()
export class ErrorFilter implements ExceptionFilter {
  constructor(
    private readonly audit: AuditService,
    private readonly logger: JsonLogger,
  ) {}

  async catch(exception: unknown, host: ArgumentsHost): Promise<void> {
    const http = host.switchToHttp();
    const request = http.getRequest<AuthenticatedRequest>();
    const response = http.getResponse<Response>();

    // Excesso de requisições fica só no log técnico, para um ataque não encher a auditoria.
    if (exception instanceof ThrottlerException) {
      this.logger.warn({ message: 'rate limited', path: redactPath(request.path) }, 'ErrorFilter');
      this.send(response, new BusinessRuleError('RATE_LIMITED'));
      return;
    }

    if (exception instanceof ForeignOriginError) {
      const origin = maskEmailsIn(String(request.headers.origin));
      const path = maskEmailsIn(redactPath(request.path));
      this.logger.warn({ message: 'foreign origin refused', path, origin }, 'ErrorFilter');
      this.send(response, exception);
      return;
    }

    if (exception instanceof BusinessRuleError) {
      if (REFUSAL_STATUSES.has(exception.status) && exception.code !== 'VALIDATION_ERROR') {
        await this.register('refusal', exception.code, request);
      }
      this.send(response, exception);
      return;
    }

    // Erros do próprio framework (rota inexistente, JSON malformado) mantêm o status.
    if (exception instanceof HttpException && exception.getStatus() < 500) {
      response
        .status(exception.getStatus())
        .json({ code: 'VALIDATION_ERROR', message: ERROR_CATALOG.VALIDATION_ERROR.message });
      return;
    }

    const error = exception instanceof Error ? exception : new Error(String(exception));
    this.logger.error(maskEmailsIn(error.message), maskEmailsIn(String(error.stack)), 'Error');
    await this.register('error', 'INTERNAL_ERROR', request, maskEmailsIn(error.message));
    this.send(response, new BusinessRuleError('INTERNAL_ERROR'));
  }

  private send(response: Response, error: BusinessRuleError): void {
    response
      .status(error.status)
      .json({ code: error.code, message: error.message, details: error.details });
  }

  private async register(
    type: 'refusal' | 'error',
    code: string,
    request: AuthenticatedRequest,
    summary?: string,
  ): Promise<void> {
    try {
      await this.audit.record({
        type,
        area: auditArea(request.path),
        actorId: request.user?.id,
        action: code,
        entity: 'request',
        details: { method: request.method, path: redactPath(request.path), summary },
      });
    } catch (failure) {
      // A auditoria fora do ar não pode trocar a resposta que o usuário recebe.
      this.logger.error(maskEmailsIn(String(failure)), 'ErrorFilter');
    }
  }
}
