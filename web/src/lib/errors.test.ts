import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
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

describe('catálogo do front', () => {
  it('RNF16: cada código de docs/codigos-de-erro.md tem a mesma mensagem na tela', () => {
    const text = readFileSync(resolve(process.cwd(), '../docs/codigos-de-erro.md'), 'utf8');
    const rows = [...text.matchAll(/^\| `([A-Z_]+)` \| \d{3} \| (.+?) \|[^|]*\|$/gm)];
    expect(rows.length).toBeGreaterThan(60);
    for (const [, code = '', message] of rows) {
      expect({ code, message: messageFor(code) }).toEqual({ code, message });
    }
  });
});

describe('validação dos formulários', () => {
  it('RNF16: toda mensagem de zod em schemas.ts está na seção 9 do catálogo', () => {
    const features = resolve(process.cwd(), 'src/features');
    const doc = readFileSync(resolve(process.cwd(), '../docs/codigos-de-erro.md'), 'utf8');
    const messages = readdirSync(features, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .flatMap((entry) => {
        try {
          const source = readFileSync(resolve(features, entry.name, 'schemas.ts'), 'utf8');
          return [...source.matchAll(/'([A-ZÀ-Ú][^'\n]*\.)'/g)].map((match) => match[1] ?? '');
        } catch (error) {
          // Feature sem schemas.ts é normal; qualquer outra falha de leitura precisa aparecer.
          if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
          throw error;
        }
      });
    expect(messages.length).toBeGreaterThan(15);
    for (const message of messages) {
      expect({ message, listed: doc.includes(`| ${message} |`) }).toEqual({
        message,
        listed: true,
      });
    }
  });
});
