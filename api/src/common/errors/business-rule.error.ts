import { ERROR_CATALOG, type ErrorCode } from './catalog';

/** Troca os marcadores do catálogo, como `{dias}`, pelos valores de `details`. */
function fill(message: string, details: Record<string, unknown> = {}): string {
  return message.replace(/\{(\w+)\}/g, (marker, key: string) =>
    String((details[key] as string | number | undefined) ?? marker),
  );
}

/** Único jeito de recusar um pedido: o status e a mensagem vêm do catálogo (RNF16). */
export class BusinessRuleError extends Error {
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    readonly details?: Record<string, unknown>,
  ) {
    super(fill(ERROR_CATALOG[code].message, details));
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
