/**
 * Tira do caminho o que vale como credencial: os tokens de convite e de redefinição de senha vão
 * na URL e não podem ficar em log nem em auditoria (RNF31). Rota nova com `:token` entra aqui e
 * em `web/nginx.conf`; o teste ao lado falha se faltar.
 */
export const redactPath = (path: string): string =>
  path.replace(/(\/(?:invitation-links|auth\/reset-password)\/)[^/?]+/i, '$1:token');
