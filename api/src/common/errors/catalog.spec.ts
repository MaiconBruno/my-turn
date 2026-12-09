import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ERROR_CATALOG } from './catalog';

/** Linhas `| \`CODE\` | 422 | mensagem | origem |` de docs/codigos-de-erro.md. */
function documented(): Map<string, { status: number; message: string }> {
  const text = readFileSync(join(__dirname, '../../../../docs/codigos-de-erro.md'), 'utf8');
  const rows = new Map<string, { status: number; message: string }>();
  for (const line of text.split('\n')) {
    const cells = /^\| `([A-Z_]+)` \| (\d{3}) \| (.+?) \|[^|]*\|$/.exec(line);
    if (cells) rows.set(String(cells[1]), { status: Number(cells[2]), message: String(cells[3]) });
  }
  return rows;
}

describe('catálogo de erros', () => {
  it('RNF16: cada código do documento existe na API com o mesmo status e a mesma mensagem', () => {
    const docs = documented();
    expect(docs.size).toBeGreaterThan(60);
    for (const [code, expected] of docs) {
      expect({ code, ...(ERROR_CATALOG as Record<string, object>)[code] }).toEqual({
        code,
        ...expected,
      });
    }
  });

  it('RNF16: a API não tem código que o documento desconhece', () => {
    const docs = documented();
    expect(Object.keys(ERROR_CATALOG).filter((code) => !docs.has(code))).toEqual([]);
  });
});
