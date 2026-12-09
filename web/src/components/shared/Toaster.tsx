import { Toaster as Sonner } from 'sonner';

/**
 * Avisos curtos de sucesso (R.7, ADR 0015): cartão sem borda, sombra de camada e cantos quase retos,
 * como o resto do sistema. Só modo claro. O erro de regra continua no `ErrorAlert` do formulário.
 */
export function Toaster() {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      duration={4000}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-full items-center gap-2 rounded-sm bg-card p-4 text-sm text-card-foreground shadow-(--shadow-card)',
          description: 'text-muted-foreground',
        },
      }}
    />
  );
}
