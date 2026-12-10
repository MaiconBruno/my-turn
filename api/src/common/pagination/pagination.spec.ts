import { PAGE_SIZE, pageArgs, toPaged } from './pagination';

describe('paginação', () => {
  it('RNF35: 10 por página, a primeira por padrão', () => {
    expect(PAGE_SIZE).toBe(10);
    expect(pageArgs()).toEqual({ skip: 0, take: 10 });
    expect(pageArgs(3)).toEqual({ skip: 20, take: 10 });
  });

  it('RNF35: o envelope leva o total e a página pedida', () => {
    expect(toPaged(['a'], 11, 2)).toEqual({ items: ['a'], total: 11, page: 2, pageSize: 10 });
    expect(toPaged([], 0).page).toBe(1);
  });
});
