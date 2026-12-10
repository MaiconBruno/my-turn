import type { ReactNode } from 'react';

/** Painel de apresentação ao lado do formulário nas telas sem sessão (RNF33). */
export function ShowcasePanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section
      aria-label={label}
      className="flex w-full max-w-sm flex-col items-center justify-center gap-4 overflow-hidden rounded-lg bg-card bg-radial from-primary/20 via-card to-card p-4 text-center shadow-card lg:max-w-none lg:flex-1 lg:gap-8 lg:rounded-none lg:p-10"
    >
      {children}
    </section>
  );
}
