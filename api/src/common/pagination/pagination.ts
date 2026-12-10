/** RNF35: toda lista exibida tem no máximo 10 itens por página; o cliente não escolhe o tamanho. */
export const PAGE_SIZE = 10;

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export const pageArgs = (page = 1) => ({ skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE });

export const toPaged = <T>(items: T[], total: number, page = 1): Paged<T> => ({
  items,
  total,
  page,
  pageSize: PAGE_SIZE,
});
