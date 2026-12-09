import { toast } from 'sonner';

/** Aviso curto de sucesso depois de uma ação (R.7). A mensagem é texto fixo da tela. */
export function notifySuccess(message: string): void {
  toast.success(message);
}
