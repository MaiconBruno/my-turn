import type { ReactNode } from 'react';
import { errorMessage } from '@/lib/errors';

/** Texto de erro anunciado a leitor de tela. Use quando a mensagem já vem pronta do catálogo. */
export function AlertText({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-sm text-destructive">
      {children}
    </p>
  );
}

/** Mensagem do catálogo para a primeira falha da lista; nada quando está tudo certo. */
export function ErrorAlert({ errors }: { errors: (Error | null)[] }) {
  const error = errors.find(Boolean);
  if (!error) return null;
  return <AlertText>{errorMessage(error)}</AlertText>;
}
