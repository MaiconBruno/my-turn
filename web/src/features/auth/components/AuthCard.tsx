import type { ReactNode } from 'react';
import { BENTO_GAP, BENTO_PADDING } from '@/components/shared/bento/BentoCard';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/**
 * Moldura das telas sem sessão (login, esqueci a senha, redefinir, convite, troca de senha):
 * fundo da página (`canvas`) e o formulário num cartão bento, como a área logada (R.6, RNF33).
 */
export function AuthCard({
  title,
  aside,
  children,
}: {
  title: string;
  /** Painel de apresentação: ao lado do formulário no desktop e abaixo dele no celular. */
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main
      className={cn(
        'flex min-h-screen justify-center bg-canvas p-4',
        aside
          ? 'flex-col items-center gap-8 lg:flex-row lg:items-stretch lg:gap-0 lg:p-0'
          : 'items-start pt-12 sm:pt-20',
      )}
    >
      <div
        className={cn(
          'flex w-full max-w-sm flex-col gap-6',
          aside && 'pt-8 lg:mx-12 lg:shrink-0 lg:justify-center lg:self-center lg:pt-0 xl:mx-24',
        )}
      >
        <header className="flex flex-col gap-1">
          <h1
            className={cn(
              'flex items-center gap-3 text-3xl font-semibold',
              // Login e "Esqueci minha senha", as telas com painel.
              aside && 'font-title text-2xl font-bold tracking-wide uppercase sm:text-3xl',
            )}
          >
            {/* A mesma marca do ícone da aba; decorativa, o nome vem em texto. */}
            <img src="/favicon.svg" alt="" className="size-9 shrink-0" />
            Falqon My Turn
          </h1>
          <p className="text-muted-foreground">{title}</p>
        </header>
        <Card
          data-slot="bento-card"
          className={cn(
            'flex flex-col rounded-lg border-0 bg-card py-0 text-card-foreground shadow-card',
            BENTO_PADDING,
            BENTO_GAP,
          )}
        >
          {children}
        </Card>
      </div>
      {aside}
    </main>
  );
}
