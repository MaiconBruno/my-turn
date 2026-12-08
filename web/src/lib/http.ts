import axios, { isAxiosError } from 'axios';

/**
 * Cliente HTTP único do front. A API fica na mesma origem, em /api (ADR 0008), e a sessão vai
 * no cookie httpOnly (ADR 0006). As mensagens de 403, 409/422, 429 e 500 saem de `lib/errors.ts`
 * em cada tela (web/CLAUDE.md, "Tratamento de resposta da API").
 */
export const http = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { Accept: 'application/json' },
});

let handleUnauthorized: () => void = () => undefined;

/** Define o que fazer quando a API responde 401. Quem registra é o router, na subida. */
export function onUnauthorized(handler: () => void): void {
  handleUnauthorized = handler;
}

http.interceptors.response.use(undefined, (error: unknown) => {
  if (isAxiosError(error) && error.response?.status === 401) handleUnauthorized();
  throw error;
});
