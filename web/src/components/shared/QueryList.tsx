import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ErrorAlert } from './ErrorAlert';

interface Props<Item> {
  label: string;
  query: UseQueryResult;
  items: Item[] | undefined;
  empty: string;
  children: (item: Item) => ReactNode;
}

/** Os quatro estados de uma lista: carregando, erro, vazia e com dados. */
export function QueryList<Item extends { id: string }>({
  label,
  query,
  items,
  empty,
  children,
}: Props<Item>) {
  if (query.error) return <ErrorAlert errors={[query.error]} />;
  if (!items) return <p className="text-muted-foreground">Carregando…</p>;
  if (items.length === 0) return <p className="text-muted-foreground">{empty}</p>;
  return (
    <ul aria-label={label} className="flex flex-col divide-y rounded-lg border">
      {items.map((item) => (
        <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
          {children(item)}
        </li>
      ))}
    </ul>
  );
}
