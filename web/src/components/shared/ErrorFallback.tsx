import { Button } from '@/components/ui/button';
import { messageFor } from '@/lib/errors';
import { AlertText } from './ErrorAlert';

/** O que aparece no lugar do que quebrou: mensagem do catálogo, sem detalhe técnico. */
export function ErrorFallback({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <AlertText>{messageFor('INTERNAL_ERROR')}</AlertText>
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        Tentar novamente
      </Button>
    </div>
  );
}
