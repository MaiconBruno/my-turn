import { AxiosError } from 'axios';
import { http as mswHttp, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/test/msw/server';
import { http } from './http';

describe('lib/http', () => {
  it('infra: chama a API em /api, na mesma origem, enviando o cookie', async () => {
    const response = await http.get<{ status: string }>('/health');

    expect(response.data).toEqual({ status: 'ok' });
    expect(http.defaults.withCredentials).toBe(true);
  });

  it('infra: devolve o erro da API no formato { code, message } do catálogo', async () => {
    server.use(
      mswHttp.get('/api/health', () =>
        HttpResponse.json(
          { code: 'INTERNAL_ERROR', message: 'Erro inesperado. Tente novamente.' },
          { status: 500 },
        ),
      ),
    );

    const error: unknown = await http.get('/health').catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(AxiosError);
    expect((error as AxiosError).response?.status).toBe(500);
    expect((error as AxiosError).response?.data).toEqual({
      code: 'INTERNAL_ERROR',
      message: 'Erro inesperado. Tente novamente.',
    });
  });
});
