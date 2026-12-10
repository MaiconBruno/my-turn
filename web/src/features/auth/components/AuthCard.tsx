import type { ReactNode } from 'react';
import { BENTO_GAP, BENTO_PADDING } from '@/components/shared/bento/BentoCard';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/**
 * Moldura das telas sem sessão (login, esqueci a senha, redefinir, convite, troca de senha):
 * fundo da página (`canvas`) e o formulário num cartão bento, como a área logada (R.6, RNF33).
 */
export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-start justify-center bg-canvas p-4 pt-12 sm:pt-20">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold">Falqon</h1>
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
    </main>
  );
}
