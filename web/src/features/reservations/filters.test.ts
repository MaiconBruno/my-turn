import { describe, expect, it } from 'vitest';
import { fromSearch, parseFilterSearch, toSearch } from './filters';

const search = {
  situacao: 'pending' as const,
  categoria: 'room' as const,
  recurso: 'r1',
  de: '2027-01-04',
  ate: '2027-01-08',
};

describe('filtros de reserva na URL', () => {
  it('RF90: vão e voltam entre a URL e a consulta', () => {
    expect(toSearch(fromSearch(parseFilterSearch(search)))).toEqual(search);
  });

  it('RF90: valor inválido é ignorado', () => {
    const parsed = parseFilterSearch({
      situacao: 'x',
      categoria: 'x',
      recurso: 'a b',
      de: '2027-02-30',
      ate: 3,
    });

    expect(Object.values(parsed).filter(Boolean)).toEqual([]);
  });
});
