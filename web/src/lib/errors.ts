import { isAxiosError } from 'axios';

// Espelha docs/codigos-de-erro.md, só com os códigos que as telas atuais recebem.
const MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: 'E-mail ou senha incorretos.',
  NOT_AUTHENTICATED: 'Sua sessão expirou. Entre novamente.',
  SESSION_REVOKED: 'Sua senha foi alterada. Entre novamente.',
  USER_ANONYMIZED: 'Esta conta não está mais ativa.',
  PASSWORD_CHANGE_REQUIRED: 'Defina uma nova senha para continuar.',
  FORBIDDEN_ROLE: 'Você não tem permissão para esta ação.',
  RATE_LIMITED: 'Muitas tentativas. Tente novamente em alguns minutos.',
  WEAK_PASSWORD:
    'A senha precisa ter no mínimo 8 caracteres, com pelo menos uma letra e um número.',
  PASSWORD_SAME_AS_CURRENT: 'A nova senha não pode ser igual à atual.',
  VALIDATION_ERROR: 'Verifique os campos destacados.',
  INTERNAL_ERROR: 'Não foi possível concluir a operação. Tente novamente.',
};

export function messageFor(code: string): string {
  return MESSAGES[code] ?? 'Não foi possível concluir a operação. Tente novamente.';
}

/** Mensagem para mostrar na tela, a partir do `code` que a API devolveu. */
export function errorMessage(error: unknown): string {
  const data: unknown = isAxiosError(error) ? error.response?.data : undefined;
  const code = (data as { code?: unknown } | null | undefined)?.code;
  return messageFor(typeof code === 'string' ? code : 'INTERNAL_ERROR');
}
