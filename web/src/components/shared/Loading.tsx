import { cn } from 'cn';
import { Skeleton } from '@/components/ui/skeleton';

/** RNF16: carregando, com o esqueleto no lugar do conteúdo. `className` dá a altura reservada. */
export function Loading({ className }: { className?: string }) {
  return (
    <div aria-busy="true" className={cn('flex flex-col gap-2', className)}>
      <p className="text-muted-foreground">Carregando…</p>
      <Skeleton className="h-12 w-full" aria-hidden />
      <Skeleton className="h-12 w-full" aria-hidden />
    </div>
  );
}
