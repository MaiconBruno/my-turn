import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ErrorAlert } from './ErrorAlert';
import { Loading } from './Loading';

interface Props<Item> {
  label: string;
  query: UseQueryResult;
  items: Item[] | undefined;
  empty: string;
  /** Cartões em grade (1, 2 ou 3 colunas) em vez de linhas. */
  grid?: boolean;
  /** Na grade, cartões compactos e clicáveis por inteiro (o filho traz um link esticado). */
  subtle?: boolean;
  children: (item: Item) => ReactNode;
}

/** Os quatro estados de uma lista: carregando, erro, vazia e com dados. */
export function QueryList<Item extends { id: string }>({
  label,
  query,
  items,
  empty,
  grid = false,
  subtle = false,
  children,
}: Props<Item>) {
  if (query.error) return <ErrorAlert errors={[query.error]} />;
  if (!items) return <Loading />;
  if (items.length === 0) return <p className="text-muted-foreground">{empty}</p>;
  return (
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
}
