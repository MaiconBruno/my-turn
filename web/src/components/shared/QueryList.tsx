import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ErrorAlert } from './ErrorAlert';
import { Loading } from './Loading';
import { Pager, type Pagination } from './Pager';

interface Props<Item> {
  label: string;
  query: UseQueryResult;
  items: Item[] | undefined;
  empty: string;
  /** Cartões em grade (1, 2 ou 3 colunas) em vez de linhas. */
  grid?: boolean;
  /** Na grade, cartões compactos e clicáveis por inteiro (o filho traz um link esticado). */
  subtle?: boolean;
  /** RNF35: toda lista vinda da API passa a página atual e como trocá-la. */
  pagination?: Pagination;
  children: (item: Item) => ReactNode;
}

/** Os quatro estados de uma lista (carregando, erro, vazia e com dados) e a paginação dela. */
export function QueryList<Item extends { id: string }>({
  label,
  query,
  items,
  empty,
  grid = false,
  subtle = false,
  pagination,
  children,
}: Props<Item>) {
  if (query.error) return <ErrorAlert errors={[query.error]} />;
  if (!items) return <Loading />;
  const list =
    items.length === 0 ? (
      <p className="text-muted-foreground">{empty}</p>
    ) : (
      <ul
        aria-label={label}
        className={
          grid ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col divide-y divide-border'
        }
      >
        {items.map((item) => (
          <li
            key={item.id}
            className={
              grid
                ? subtle
                  ? 'relative flex items-center gap-3 rounded-md border border-border bg-card p-3 shadow-xs transition-colors hover:bg-muted/60'
                  : 'flex flex-col justify-between gap-4 rounded-lg border border-border bg-card p-4'
                : 'flex flex-wrap items-center justify-between gap-3 rounded-md px-2 py-3 transition-colors hover:bg-muted/60'
            }
          >
            {children(item)}
          </li>
        ))}
      </ul>
    );
  if (!pagination) return list;
  return (
    <div className="flex flex-col gap-3">
      {list}
      <Pager label={label} {...pagination} stale={query.isPlaceholderData} />
    </div>
  );
}
