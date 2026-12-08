import { AxiosError, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';
import { errorMessage, messageFor } from './errors';

const failure = (data: unknown) =>
  new AxiosError('x', 'x', undefined, undefined, { data } as AxiosResponse);

describe('lib/errors', () => {
  it('RNF16: usa a mensagem do catálogo para o code da API', () => {
    expect(errorMessage(failure({ code: 'RATE_LIMITED' }))).toMatch(/muitas tentativas/i);
  });

  it.each([failure(null), failure({}), failure({ code: 'OUTRO' }), new Error('rede')])(
    'RNF16: sem code conhecido, mostra a mensagem genérica',
    (error) => {
      expect(errorMessage(error)).toBe(messageFor('INTERNAL_ERROR'));
    },
  );
});
