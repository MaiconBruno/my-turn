import type { ReactNode } from 'react';
import { BentoCard } from '@/components/shared/bento/BentoCard';

/** Página da área logada: o `<main>` e o título. Os blocos entram como BentoCard (Section). */
export function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {children}
    </main>
  );
}

/** Bloco de uma página: é um BentoCard com o mesmo nome acessível (região pelo título). */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return <BentoCard title={title}>{children}</BentoCard>;
}
