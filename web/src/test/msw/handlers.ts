import { http, HttpResponse } from 'msw';

/**
 * Respostas padrão da API nos testes (ADR 0009). Cada feature acrescenta as suas aqui; cenário de
 * erro vai no próprio teste, com `server.use(...)`, no formato `{ code, message }` do catálogo.
 */
export const handlers = [http.get('/api/health', () => HttpResponse.json({ status: 'ok' }))];
