import type { ReactNode } from 'react';

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 p-6 pt-16">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold">Falqon</h1>
        <p className="text-muted-foreground">{title}</p>
      </header>
      {children}
    </main>
  );
}
