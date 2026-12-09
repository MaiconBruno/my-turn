/**
 * Tira do caminho o que vale como credencial: o token do convite vai na URL e não pode ficar em
 * log nem em auditoria (RNF04).
 */
export const redactPath = (path: string): string =>
  path.replace(/(\/invitation-links\/)[^/?]+/i, '$1:token');
