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

/**
 * Escrita pedida por outra origem. A resposta é a de falta de permissão, mas o registro fica só no
 * log técnico: quem recusa é a proteção contra CSRF, e um ataque encheria a auditoria.
 */
export class ForeignOriginError extends BusinessRuleError {
  constructor() {
    super('FORBIDDEN_ROLE');
  }
}
