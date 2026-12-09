import { errorMessage } from '@/lib/errors';

/** Mensagem do catálogo para a primeira falha da lista; nada quando está tudo certo. */
export function ErrorAlert({ errors }: { errors: (Error | null)[] }) {
  const error = errors.find(Boolean);
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {errorMessage(error)}
    </p>
  );
}
