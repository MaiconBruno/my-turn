import { ERROR_CATALOG, type ErrorCode } from './catalog';

/** Único jeito de recusar um pedido: o status e a mensagem vêm do catálogo (RNF16). */
export class BusinessRuleError extends Error {
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    readonly details?: Record<string, unknown>,
  ) {
    super(ERROR_CATALOG[code].message);
    this.name = 'BusinessRuleError';
    this.status = ERROR_CATALOG[code].status;
  }
}
