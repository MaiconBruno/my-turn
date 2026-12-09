import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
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
  if (!items)
    return (
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground">Carregando…</p>
        <Skeleton className="h-12 w-full" aria-hidden />
        <Skeleton className="h-12 w-full" aria-hidden />
      </div>
    );
  if (items.length === 0) return <p className="text-muted-foreground">{empty}</p>;
  return (
    <ul aria-label={label} className="flex flex-col divide-y divide-border">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-md px-2 py-3 transition-colors hover:bg-muted/60"
        >
          {children(item)}
        </li>
      ))}
    </ul>
  );
}
