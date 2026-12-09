import { randomUUID } from 'node:crypto';
import { Injectable, type NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { redactPath } from '../privacy/redact-path';
import { JsonLogger } from './json-logger';
import { requestContext } from './request-context';

export const REQUEST_ID_HEADER = 'x-request-id';

/** Aceita o id que o Nginx manda, se tiver formato seguro; senão, gera um novo. */
const VALID_ID = /^[\w-]{8,128}$/;

/**
 * Dá um `request_id` a cada requisição (RNF29): devolve no cabeçalho `X-Request-Id`, deixa no
 * contexto para todo log da requisição e registra uma linha ao terminar, com método, caminho
 * (sem query string, que pode levar token), status e duração.
 */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  constructor(private readonly logger: JsonLogger) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const received = req.header(REQUEST_ID_HEADER);
    const requestId = received !== undefined && VALID_ID.test(received) ? received : randomUUID();
    const startedAt = performance.now();

    res.setHeader(REQUEST_ID_HEADER, requestId);

    requestContext.run({ requestId }, () => {
      res.on('finish', () => {
        this.logger.log(
          {
            message: 'request completed',
            // O evento `finish` roda fora do contexto da requisição: o id vai explícito.
            request_id: requestId,
            method: req.method,
            path: redactPath(String(req.originalUrl.split('?')[0])),
            status: res.statusCode,
            duration_ms: Math.round(performance.now() - startedAt),
          },
          'HTTP',
        );
      });
      next();
    });
  }
}
