import { useId, type ReactNode } from 'react';
import { cn } from 'cn';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { Card } from '@/components/ui/card';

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

/**
 * Superfície do cartão. Sem borda: o contraste vem do fundo da página (`canvas`) e da sombra
 * de camada. `highlight` é um gradiente suave de cor de marca para cartões de destaque; o texto
 * continua escuro (`foreground`), então passa em AA mesmo sobre o laranja clareado.
 */
export type BentoSurface = 'default' | 'muted' | 'highlight' | 'transparent';

const SURFACE: Record<BentoSurface, string> = {
  default: 'bg-card text-card-foreground shadow-card',
  muted: 'bg-muted text-foreground',
  highlight: 'bg-gradient-to-br from-primary/15 via-card to-card text-foreground shadow-card',
  transparent: 'bg-transparent text-foreground',
};

/** Respiro interno padrão de todo cartão e bloco do grid. Não repita essas classes à mão. */
export const BENTO_PADDING = 'p-5 sm:p-6';
/** Espaço entre o cabeçalho, o conteúdo e os blocos de dentro do cartão. */
export const BENTO_GAP = 'gap-4';
/** Espaço entre cartões na grade. */
export const BENTO_GRID_GAP = 'gap-4 sm:gap-5';

interface Props {
  title: string;
  span?: BentoSpan;
  surface?: BentoSurface;
  /** Ação no canto do cabeçalho (ex.: um link "Ver todas"). */
  action?: ReactNode;
  /** Título centralizado no cartão; o padrão é à esquerda. */
  centerTitle?: boolean;
  children: ReactNode;
  className?: string;
}

/** Cartão de um bloco do grid bento: título (`h2`), ação opcional e conteúdo. */
export function BentoCard({
  title,
  span = 'sm',
  surface = 'default',
  action,
  centerTitle = false,
  children,
  className,
}: Props) {
  const titleId = useId();
  return (
    <Card
      role="region"
      aria-labelledby={titleId}
      data-slot="bento-card"
      data-span={span}
      data-surface={surface}
      className={cn('rounded-lg border-0 py-0', SURFACE[surface], SPAN[span], className)}
    >
      <div className={cn('flex h-full flex-col', BENTO_PADDING, BENTO_GAP)}>
        <div
          className={cn(
            'flex items-center gap-3',
            centerTitle ? 'justify-center text-center' : 'justify-between',
          )}
        >
          <h2 id={titleId} className="text-base font-semibold">
            {title}
          </h2>
          {action ? <div className="shrink-0 text-sm">{action}</div> : null}
        </div>
        <div className="flex flex-1 flex-col gap-3">
          <ErrorBoundary>{children}</ErrorBoundary>
        </div>
      </div>
    </Card>
  );
}
