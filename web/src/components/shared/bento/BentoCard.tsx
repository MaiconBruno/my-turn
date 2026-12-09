import { useId, type ReactNode } from 'react';
import { cn } from 'cn';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Tamanho do cartão no grid bento (desktop; no celular todo cartão ocupa uma coluna):
 * - `sm`: 1 coluna, 1 linha;
 * - `wide`: 2 colunas, 1 linha;
 * - `tall`: 1 coluna, 2 linhas;
 * - `lg`: 2 colunas, 2 linhas (destaque).
 * As classes são literais para o Tailwind gerar o CSS.
 */
export type BentoSpan = 'sm' | 'wide' | 'tall' | 'lg';

const SPAN: Record<BentoSpan, string> = {
  sm: '',
  wide: 'sm:col-span-2',
  tall: 'lg:row-span-2',
  lg: 'sm:col-span-2 lg:row-span-2',
};

interface Props {
  title: string;
  span?: BentoSpan;
  /** Ação no canto do cabeçalho (ex.: um link "Ver todas"). */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Cartão de um bloco do grid bento: título, ação opcional e conteúdo. */
export function BentoCard({ title, span = 'sm', action, children, className }: Props) {
  const titleId = useId();
  return (
    <Card
      role="region"
      aria-labelledby={titleId}
      data-slot="bento-card"
      data-span={span}
      className={cn('gap-4 py-5', SPAN[span], className)}
    >
      <CardHeader>
        <CardTitle id={titleId} className="text-base font-semibold">
          {title}
        </CardTitle>
        {action ? <CardAction>{action}</CardAction> : null}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">{children}</CardContent>
    </Card>
  );
}
