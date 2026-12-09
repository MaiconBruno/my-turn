import type { ReactNode } from 'react';
import { cn } from 'cn';

/**
 * Grade bento: cartões de tamanhos diferentes num grid. No celular é uma coluna só; a partir de
 * `sm` são 2 colunas; a partir de `lg`, 4 colunas. Os tamanhos de cada cartão vêm de `BentoCard`.
 */
export function BentoGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      data-slot="bento-grid"
      className={cn(
        'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[minmax(10rem,auto)]',
        className,
      )}
    >
      {children}
    </div>
  );
}
