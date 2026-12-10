/** RNF35: formato das listas paginadas pela API. */
export interface Paged<Item> {
  items: Item[];
  total: number;
  page: number;
  pageSize: number;
}

/** Lê o número de página da URL; a primeira página não aparece nela. */
export const toPage = (value: unknown): number | undefined =>
  Number(value) > 1 ? Math.trunc(Number(value)) : undefined;
