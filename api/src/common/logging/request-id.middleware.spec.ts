import { EventEmitter } from 'node:events';
import type { Request, Response } from 'express';
import { JsonLogger } from './json-logger';
import { currentRequestId } from './request-context';
import { REQUEST_ID_HEADER, RequestIdMiddleware } from './request-id.middleware';

function fakeRequest(header?: string): Request {
  return {
    method: 'GET',
    originalUrl: '/api/health?token=segredo',
    header: (name: string) => (name === REQUEST_ID_HEADER ? header : undefined),
  } as unknown as Request;
}

function fakeResponse(): Response & EventEmitter {
  const res = new EventEmitter() as Response & EventEmitter;
  const headers = new Map<string, string>();
  Object.assign(res, {
    statusCode: 200,
    setHeader: (name: string, value: string) => headers.set(name, value),
    getHeader: (name: string) => headers.get(name),
  });
  return res;
}

function setup() {
  const lines: Record<string, unknown>[] = [];
  const logger = new JsonLogger('log', (line) => {
    lines.push(JSON.parse(line) as Record<string, unknown>);
  });
  return { middleware: new RequestIdMiddleware(logger), lines };
}

describe('RequestIdMiddleware', () => {
  it('RNF29: gera um request_id, devolve no cabeçalho e o deixa no contexto', () => {
    const { middleware } = setup();
    const res = fakeResponse();
    let insideId: string | undefined;

    middleware.use(fakeRequest(), res, () => {
      insideId = currentRequestId();
    });

    const sent = res.getHeader(REQUEST_ID_HEADER);
    expect(sent).toEqual(expect.stringMatching(/^[0-9a-f-]{36}$/));
    expect(insideId).toBe(sent);
  });

  it('RNF29: reaproveita o id que chega do Nginx quando o formato é seguro', () => {
    const { middleware } = setup();
    const res = fakeResponse();

    middleware.use(fakeRequest('3f2a9c1d4b5e6f708192a3b4c5d6e7f8'), res, () => undefined);

    expect(res.getHeader(REQUEST_ID_HEADER)).toBe('3f2a9c1d4b5e6f708192a3b4c5d6e7f8');
  });

  it('RNF29: troca por um id novo o cabeçalho com formato inseguro', () => {
    const { middleware } = setup();
    const res = fakeResponse();

    middleware.use(fakeRequest('id com espaço\n{"level":"fatal"}'), res, () => undefined);

    expect(res.getHeader(REQUEST_ID_HEADER)).toEqual(expect.stringMatching(/^[0-9a-f-]{36}$/));
  });

  it('RNF29: registra a requisição ao terminar, sem a query string', () => {
    const { middleware, lines } = setup();
    const res = fakeResponse();

    middleware.use(fakeRequest(), res, () => undefined);
    res.statusCode = 404;
    res.emit('finish');

    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({
      level: 'log',
      context: 'HTTP',
      message: 'request completed',
      method: 'GET',
      path: '/api/health',
      status: 404,
      request_id: res.getHeader(REQUEST_ID_HEADER),
    });
    expect(lines[0]?.duration_ms).toEqual(expect.any(Number));
  });
});
