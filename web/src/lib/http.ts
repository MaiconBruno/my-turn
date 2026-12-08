import axios from 'axios';

/**
 * Cliente HTTP único do front. A API fica na mesma origem, em /api (ADR 0008), e a sessão vai
 * no cookie httpOnly (ADR 0006). O tratamento de 401, 403, 409/422, 429 e 500 entra com a
 * autenticação, na fase 3 (web/CLAUDE.md, "Tratamento de resposta da API").
 */
export const http = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { Accept: 'application/json' },
});
