import { useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { ErrorFallback } from './ErrorFallback';
import { Loading } from './Loading';

/** Error boundary das rotas: a moldura continua, só a tela que falhou é trocada. */
export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <ErrorFallback
        onRetry={() => {
          reset();
          void router.invalidate();
        }}
      />
    </main>
  );
}

/** Enquanto a rota prepara os dados (sessão, guarda). */
export function RoutePending() {
  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <Loading />
    </main>
  );
}
