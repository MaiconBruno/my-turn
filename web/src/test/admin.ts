// Apoio dos testes do painel: sessão de admin e API simulada que registra o que foi pedido.
import { http, HttpResponse } from 'msw';
import { server } from './msw/server';

export const admin = {
  id: 'admin',
  name: 'Ada',
  email: 'ada@falqon.test',
  role: 'admin',
  isBlocked: false,
  mustChangePassword: false,
};

export const manager = {
  ...admin,
  id: 'manager',
  name: 'Marina',
  email: 'marina@falqon.test',
  role: 'manager',
};

export const refuse = (code: string, status = 422) =>
  HttpResponse.json({ code, message: '' }, { status });

export const impact = [
  {
    reservationId: 'r1',
    resourceName: 'Sala Aurora',
    ownerName: 'Caio',
    startAt: '2027-01-04T12:00:00Z',
    endAt: '2027-01-04T13:00:00Z',
    effect: 'cancel',
  },
  {
    reservationId: 'r2',
    resourceName: 'Sala Foco',
    ownerName: 'Lia',
    startAt: '2027-01-05T12:00:00Z',
    endAt: '2027-01-05T13:00:00Z',
    effect: 'leave',
  },
];

export interface Call {
  method: string;
  path: string;
  body: unknown;
}

/**
 * `reads`: resposta de cada GET. Toda escrita é registrada e respondida com o que `writes` disser
 * para `MÉTODO /caminho`, ou com 204.
 */
export function fakeApi(
  reads: Record<string, unknown>,
  writes: Record<string, () => Response> = {},
  user: object = admin,
): Call[] {
  const calls: Call[] = [];
  server.use(
    http.get('/api/auth/me', () => HttpResponse.json(user)),
    http.all('/api/*', async ({ request }) => {
      const url = new URL(request.url);
      const path = url.pathname.replace('/api', '');
      if (path === '/auth/me') return HttpResponse.json(user);
      if (request.method === 'GET' && path in reads) {
        calls.push({ method: 'GET', path: `${path}${url.search}`, body: null });
        const answer = reads[path];
        return answer instanceof Response ? answer.clone() : HttpResponse.json(answer as object);
      }
      const text = await request.text();
      const body: unknown = text ? JSON.parse(text) : null;
      calls.push({ method: request.method, path, body });
      return writes[`${request.method} ${path}`]?.() ?? new HttpResponse(null, { status: 204 });
    }),
  );
  return calls;
}

export const writesOf = (calls: Call[]) => calls.filter((call) => call.method !== 'GET');
