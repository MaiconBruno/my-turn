import { isAxiosError } from 'axios';

// Espelha docs/codigos-de-erro.md (RNF16).
const MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: 'E-mail ou senha incorretos.',
  NOT_AUTHENTICATED: 'Sua sessão expirou. Entre novamente.',
  SESSION_REVOKED: 'Sua senha foi alterada. Entre novamente.',
  USER_ANONYMIZED: 'Esta conta não está mais ativa.',
  PASSWORD_CHANGE_REQUIRED: 'Defina uma nova senha para continuar.',
  FORBIDDEN_ROLE: 'Você não tem permissão para esta ação.',
  FORBIDDEN_SCOPE: 'Esta ação só pode ser feita por um gerente da equipe envolvida.',
  USER_BLOCKED: 'Sua conta está bloqueada para novas reservas.',
  RATE_LIMITED: 'Muitas tentativas. Tente novamente em alguns minutos.',
  WEAK_PASSWORD:
    'A senha precisa ter no mínimo 8 caracteres, com pelo menos uma letra e um número.',
  PASSWORD_SAME_AS_CURRENT: 'A nova senha não pode ser igual à atual.',
  CURRENT_PASSWORD_INVALID: 'A senha atual está incorreta.',
  EMAIL_ALREADY_REGISTERED: 'Este e-mail já está cadastrado.',
  INVITATION_ALREADY_ACTIVE: 'Já existe um convite ativo para este e-mail.',
  INVITATION_EXPIRED: 'Este convite expirou. Peça um novo convite.',
  INVITATION_INVALID: 'Convite não encontrado ou já utilizado.',
  INVITATION_ALREADY_DECIDED: 'Este convite já foi aceito ou cancelado.',
  RESET_TOKEN_INVALID: 'Este link não é válido. Peça um novo.',
  RESET_TOKEN_EXPIRED: 'Este link expirou. Peça um novo.',
  MANAGER_INVITE_FORBIDDEN: 'Somente o administrador pode convidar gerentes.',
  USER_NOT_FOUND: 'Usuário não encontrado.',
  LAST_TEAM_MANAGER:
    'Esta equipe ficaria sem gerente. Indique outro gerente ou transfira os colaboradores antes.',
  CANNOT_ACT_ON_SELF: 'Você não pode fazer isso na sua própria conta.',
  ADMIN_PROTECTED: 'A conta do administrador não pode ser rebaixada, bloqueada nem anonimizada.',
  USER_ALREADY_ANONYMIZED: 'Este usuário já foi anonimizado.',
  USER_ALREADY_BLOCKED: 'Este usuário já está bloqueado.',
  TEAM_NOT_FOUND: 'Equipe não encontrada.',
  MANAGER_TEAM_LIMIT: 'Este gerente já atingiu o limite de equipes.',
  USER_ALREADY_IN_TEAM:
    'Este colaborador já pertence a uma equipe. Use a solicitação de transferência.',
  TRANSFER_ALREADY_PENDING: 'Já existe uma transferência pendente para este colaborador.',
  TRANSFER_NOT_FOUND: 'Solicitação de transferência não encontrada.',
  TRANSFER_ALREADY_DECIDED: 'Esta solicitação já foi decidida.',
  MANAGER_REQUEST_ALREADY_PENDING: 'Já existe um pedido pendente para este gerente nesta equipe.',
  MANAGER_REQUEST_NOT_FOUND: 'Pedido de equipe não encontrado.',
  MANAGER_REQUEST_ALREADY_DECIDED: 'Este pedido já foi decidido.',
  NOT_A_MANAGER: 'O destinatário precisa ser um gerente.',
  RESOURCE_NOT_FOUND: 'Recurso não encontrado.',
  RESOURCE_INACTIVE: 'Este recurso está inativo e não aceita reservas.',
  RESOURCE_ALREADY_ACTIVE: 'Este recurso já está ativo.',
  RESOURCE_ALREADY_INACTIVE: 'Este recurso já está inativo.',
  IMPACT_CONFIRMATION_REQUIRED: 'Esta mudança cancela reservas futuras. Confirme para continuar.',
  INVALID_CATEGORY_FIELDS: 'Os campos informados não valem para esta categoria de recurso.',
  INVALID_BUSINESS_HOURS: 'O horário de fechamento precisa ser depois do de abertura.',
  RESERVATION_NOT_FOUND: 'Reserva não encontrada.',
  SLOT_UNAVAILABLE: 'Este horário não está mais disponível.',
  PERSON_CONFLICT: 'Uma das pessoas já tem outra reserva neste horário.',
  NO_UNITS_AVAILABLE: 'Não há unidades suficientes deste equipamento no período.',
  NO_SEATS_AVAILABLE: 'Todos os lugares desta mesa já estão ocupados no período.',
  VERSION_CONFLICT: 'Esta reserva foi alterada por outra pessoa. Recarregue e tente de novo.',
  OUTSIDE_BUSINESS_HOURS: 'O horário escolhido está fora do funcionamento da empresa.',
  ADVANCE_LIMIT_EXCEEDED: 'Esta categoria só aceita reservas com até {dias} dias de antecedência.',
  ACTIVE_LIMIT_REACHED: 'Você atingiu o limite de reservas ativas desta categoria.',
  MAX_DURATION_EXCEEDED: 'A duração máxima para esta categoria é de {horas} horas.',
  CAPACITY_EXCEEDED: 'A sala não comporta o dono e os participantes escolhidos.',
  CHANGE_DEADLINE_PASSED: 'Alterações só são aceitas até 1 hora antes do início.',
  CANCEL_DEADLINE_PASSED: 'O prazo para cancelar esta reserva já passou.',
  LEAVE_DEADLINE_PASSED: 'Você só pode sair da reserva até 1 hora antes do início.',
  APPROVAL_DEADLINE_PASSED: 'O prazo de aprovação desta reserva já passou.',
  APPROVAL_NOT_REQUIRED: 'Esta reserva não precisa de aprovação.',
  RESERVATION_ALREADY_DECIDED: 'Esta reserva já foi decidida.',
  RESERVATION_NOT_PENDING: 'Esta reserva não está aguardando aprovação.',
  APPROVAL_REQUIRED_TO_CHANGE:
    'Reservas que exigem aprovação só podem ser alteradas por um gerente ou pelo administrador.',
  PARTICIPANT_OUT_OF_SCOPE: 'Você só pode incluir participantes da sua equipe.',
  PARTICIPANT_NOT_ALLOWED: 'Esta categoria de recurso não aceita participantes.',
  PARTICIPANT_UNAVAILABLE: 'Esta pessoa não pode ser incluída em reservas.',
  DAILY_STARTS_TOMORROW: 'Reserva por dia precisa começar a partir de amanhã.',
  NOT_A_PARTICIPANT: 'Você não é participante desta reserva.',
  VALIDATION_ERROR: 'Verifique os campos destacados.',
  INTERNAL_ERROR: 'Não foi possível concluir a operação. Tente novamente.',
};

export function messageFor(code: string): string {
  return MESSAGES[code] ?? 'Não foi possível concluir a operação. Tente novamente.';
}

/** Mensagem para mostrar na tela, a partir do `code` que a API devolveu. */
export function errorMessage(error: unknown): string {
  const data: unknown = isAxiosError(error) ? error.response?.data : undefined;
  const { code, details } = (data ?? {}) as { code?: unknown; details?: Record<string, unknown> };
  // Marcadores como `{dias}` vêm preenchidos pelos detalhes da recusa.
  return messageFor(typeof code === 'string' ? code : 'INTERNAL_ERROR').replace(
    /\{(\w+)\}/g,
    (marker, key: string) => String((details?.[key] as number | undefined) ?? marker),
  );
}
