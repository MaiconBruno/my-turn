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

/** Rotas que a API devolve paginadas (RNF35). */
const PAGED = new Set([
  '/users',
  '/invitations',
  '/resources',
  '/notifications',
  '/team-transfers',
  '/team-manager-requests',
  '/reservations/mine',
  '/reservations/team',
]);

export const paged = (all: unknown[], page = 1) => ({
  items: all.slice((page - 1) * 10, page * 10),
  total: all.length,
  page,
  pageSize: 10,
});

interface TeamFixture {
  id: string;
  name: string;
  managers: { id: string }[];
  members: unknown[];
}

const summary = (team: TeamFixture) => ({
  id: team.id,
  name: team.name,
  managerIds: team.managers.map((manager) => manager.id),
  memberCount: team.members.length,
});

/** De qual dado de exemplo cada rota sai, e como. `undefined`: a rota não está simulada. */
function answerFor(reads: Record<string, unknown>, url: URL, path: string): unknown {
  const page = Number(url.searchParams.get('page') ?? 1);
  const pick = (key: string, shape: (value: unknown[]) => unknown) => {
    const value = reads[key];
    if (value === undefined) return undefined;
    return value instanceof Response ? value.clone() : shape(value as unknown[]);
  };

  // Resposta exata vence a derivada.
  if (!PAGED.has(path) && path !== '/teams' && path in reads) return pick(path, (value) => value);
  if (path === '/users/options') return pick('/users', (users) => users);
  // Seletores de apoio: sem dado de exemplo, vêm vazios.
  if (path === '/resources/options') return pick('/resources', (resources) => resources) ?? [];
  if (path === '/teams/options') {
    return pick('/teams', (teams) =>
      (teams as TeamFixture[]).map(({ id, name }) => ({ id, name })),
    );
  }
  if (path === '/teams') {
    return pick('/teams', (teams) => paged((teams as TeamFixture[]).map(summary), page));
  }
  const team = /^\/teams\/([^/]+)(?:\/(managers|members))?$/.exec(path);
  if (team && team[1] !== 'directory') {
    return pick('/teams', (teams) => {
      const found = (teams as TeamFixture[]).find((one) => one.id === team[1]) as TeamFixture;
      return team[2] ? paged(found[team[2] as 'managers' | 'members'], page) : summary(found);
    });
  }
  const pending = /^\/pending\/(.+)$/.exec(path);
  if (pending) {
    const key = pending[1] === 'manager-requests' ? 'managerRequests' : (pending[1] as string);
    return pick('/pending', (all) =>
      paged((all as unknown as Record<string, unknown[]>)[key] ?? [], page),
    );
  }
  if (!PAGED.has(path)) return undefined;
  const category = path === '/resources' ? url.searchParams.get('category') : null;
  return pick(path, (value) => {
    if (!Array.isArray(value)) return value;
    const status = url.searchParams.get('status')?.split(',');
    const list = value.filter((one) => {
      const item = one as { category?: string; status?: string };
      return (
        (!category || item.category === category) && (!status || status.includes(item.status ?? ''))
      );
    });
    return paged(list, page);
  });
}

/**
 * `reads`: resposta de cada GET, com as listas inteiras: a paginação e as rotas derivadas são
 * montadas aqui, como a API faz. Toda escrita é registrada e respondida com o que `writes` disser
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
      const answer = request.method === 'GET' ? answerFor(reads, url, path) : undefined;
      if (answer !== undefined) {
        calls.push({ method: 'GET', path: `${path}${url.search}`, body: null });
        return answer instanceof Response ? answer : HttpResponse.json(answer as object);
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
