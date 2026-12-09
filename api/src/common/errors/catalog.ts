// Espelho de docs/codigos-de-erro.md. Mudança de mensagem começa no documento.
export const ERROR_CATALOG = {
  INVALID_CREDENTIALS: { status: 401, message: 'E-mail ou senha incorretos.' },
  NOT_AUTHENTICATED: { status: 401, message: 'Sua sessão expirou. Entre novamente.' },
  SESSION_REVOKED: { status: 401, message: 'Sua senha foi alterada. Entre novamente.' },
  USER_ANONYMIZED: { status: 401, message: 'Esta conta não está mais ativa.' },
  PASSWORD_CHANGE_REQUIRED: { status: 403, message: 'Defina uma nova senha para continuar.' },
  FORBIDDEN_ROLE: { status: 403, message: 'Você não tem permissão para esta ação.' },
  FORBIDDEN_SCOPE: {
    status: 403,
    message: 'Esta ação só pode ser feita por um gerente da equipe envolvida.',
  },
  USER_BLOCKED: { status: 403, message: 'Sua conta está bloqueada para novas reservas.' },
  RATE_LIMITED: { status: 429, message: 'Muitas tentativas. Tente novamente em alguns minutos.' },
  WEAK_PASSWORD: {
    status: 422,
    message: 'A senha precisa ter no mínimo 8 caracteres, com pelo menos uma letra e um número.',
  },
  PASSWORD_SAME_AS_CURRENT: { status: 422, message: 'A nova senha não pode ser igual à atual.' },
  CURRENT_PASSWORD_INVALID: { status: 422, message: 'A senha atual está incorreta.' },
  EMAIL_ALREADY_REGISTERED: { status: 422, message: 'Este e-mail já está cadastrado.' },
  INVITATION_ALREADY_ACTIVE: {
    status: 422,
    message: 'Já existe um convite ativo para este e-mail.',
  },
  INVITATION_EXPIRED: { status: 422, message: 'Este convite expirou. Peça um novo convite.' },
  INVITATION_INVALID: { status: 404, message: 'Convite não encontrado ou já utilizado.' },
  INVITATION_ALREADY_DECIDED: { status: 409, message: 'Este convite já foi aceito ou cancelado.' },
  RESET_TOKEN_INVALID: { status: 404, message: 'Este link não é válido. Peça um novo.' },
  RESET_TOKEN_EXPIRED: { status: 422, message: 'Este link expirou. Peça um novo.' },
  MANAGER_INVITE_FORBIDDEN: {
    status: 403,
    message: 'Somente o administrador pode convidar gerentes.',
  },
  USER_NOT_FOUND: { status: 404, message: 'Usuário não encontrado.' },
  LAST_TEAM_MANAGER: {
    status: 422,
    message:
      'Esta equipe ficaria sem gerente. Indique outro gerente ou transfira os colaboradores antes.',
  },
  CANNOT_ACT_ON_SELF: { status: 422, message: 'Você não pode fazer isso na sua própria conta.' },
  ADMIN_PROTECTED: {
    status: 422,
    message: 'A conta do administrador não pode ser rebaixada, bloqueada nem anonimizada.',
  },
  USER_ALREADY_ANONYMIZED: { status: 409, message: 'Este usuário já foi anonimizado.' },
  USER_ALREADY_BLOCKED: { status: 409, message: 'Este usuário já está bloqueado.' },
  TEAM_NOT_FOUND: { status: 404, message: 'Equipe não encontrada.' },
  MANAGER_TEAM_LIMIT: { status: 422, message: 'Este gerente já atingiu o limite de equipes.' },
  USER_ALREADY_IN_TEAM: {
    status: 422,
    message: 'Este colaborador já pertence a uma equipe. Use a solicitação de transferência.',
  },
  TRANSFER_ALREADY_PENDING: {
    status: 422,
    message: 'Já existe uma transferência pendente para este colaborador.',
  },
  TRANSFER_NOT_FOUND: { status: 404, message: 'Solicitação de transferência não encontrada.' },
  TRANSFER_ALREADY_DECIDED: { status: 409, message: 'Esta solicitação já foi decidida.' },
  MANAGER_REQUEST_ALREADY_PENDING: {
    status: 422,
    message: 'Já existe um pedido pendente para este gerente nesta equipe.',
  },
  MANAGER_REQUEST_NOT_FOUND: { status: 404, message: 'Pedido de equipe não encontrado.' },
  MANAGER_REQUEST_ALREADY_DECIDED: { status: 409, message: 'Este pedido já foi decidido.' },
  NOT_A_MANAGER: { status: 422, message: 'O destinatário precisa ser um gerente.' },
  RESOURCE_NOT_FOUND: { status: 404, message: 'Recurso não encontrado.' },
  RESOURCE_INACTIVE: { status: 422, message: 'Este recurso está inativo e não aceita reservas.' },
  RESOURCE_ALREADY_ACTIVE: { status: 409, message: 'Este recurso já está ativo.' },
  RESOURCE_ALREADY_INACTIVE: { status: 409, message: 'Este recurso já está inativo.' },
  IMPACT_CONFIRMATION_REQUIRED: {
    status: 422,
    message: 'Esta mudança cancela reservas futuras. Confirme para continuar.',
  },
  INVALID_CATEGORY_FIELDS: {
    status: 422,
    message: 'Os campos informados não valem para esta categoria de recurso.',
  },
  INVALID_BUSINESS_HOURS: {
    status: 422,
    message: 'O horário de fechamento precisa ser depois do de abertura.',
  },
  RESERVATION_NOT_FOUND: { status: 404, message: 'Reserva não encontrada.' },
  SLOT_UNAVAILABLE: { status: 409, message: 'Este horário não está mais disponível.' },
  PERSON_CONFLICT: { status: 409, message: 'Uma das pessoas já tem outra reserva neste horário.' },
  NO_UNITS_AVAILABLE: {
    status: 409,
    message: 'Não há unidades suficientes deste equipamento no período.',
  },
  NO_SEATS_AVAILABLE: {
    status: 409,
    message: 'Todos os lugares desta mesa já estão ocupados no período.',
  },
  VERSION_CONFLICT: {
    status: 409,
    message: 'Esta reserva foi alterada por outra pessoa. Recarregue e tente de novo.',
  },
  OUTSIDE_BUSINESS_HOURS: {
    status: 422,
    message: 'O horário escolhido está fora do funcionamento da empresa.',
  },
  ADVANCE_LIMIT_EXCEEDED: {
    status: 422,
    message: 'Esta categoria só aceita reservas com até {dias} dias de antecedência.',
  },
  ACTIVE_LIMIT_REACHED: {
    status: 422,
    message: 'Você atingiu o limite de reservas ativas desta categoria.',
  },
  MAX_DURATION_EXCEEDED: {
    status: 422,
    message: 'A duração máxima para esta categoria é de {horas} horas.',
  },
  CAPACITY_EXCEEDED: {
    status: 422,
    message: 'A sala não comporta o dono e os participantes escolhidos.',
  },
  CHANGE_DEADLINE_PASSED: {
    status: 422,
    message: 'Alterações só são aceitas até 1 hora antes do início.',
  },
  CANCEL_DEADLINE_PASSED: { status: 422, message: 'O prazo para cancelar esta reserva já passou.' },
  LEAVE_DEADLINE_PASSED: {
    status: 422,
    message: 'Você só pode sair da reserva até 1 hora antes do início.',
  },
  APPROVAL_DEADLINE_PASSED: {
    status: 422,
    message: 'O prazo de aprovação desta reserva já passou.',
  },
  APPROVAL_NOT_REQUIRED: { status: 422, message: 'Esta reserva não precisa de aprovação.' },
  RESERVATION_ALREADY_DECIDED: { status: 409, message: 'Esta reserva já foi decidida.' },
  RESERVATION_NOT_PENDING: { status: 422, message: 'Esta reserva não está aguardando aprovação.' },
  APPROVAL_REQUIRED_TO_CHANGE: {
    status: 403,
    message:
      'Reservas que exigem aprovação só podem ser alteradas por um gerente ou pelo administrador.',
  },
  PARTICIPANT_OUT_OF_SCOPE: {
    status: 403,
    message: 'Você só pode incluir participantes da sua equipe.',
  },
  PARTICIPANT_NOT_ALLOWED: {
    status: 422,
    message: 'Esta categoria de recurso não aceita participantes.',
  },
  PARTICIPANT_UNAVAILABLE: {
    status: 422,
    message: 'Esta pessoa não pode ser incluída em reservas.',
  },
  DAILY_STARTS_TOMORROW: {
    status: 422,
    message: 'Reserva por dia precisa começar a partir de amanhã.',
  },
  NOT_A_PARTICIPANT: { status: 422, message: 'Você não é participante desta reserva.' },
  VALIDATION_ERROR: { status: 422, message: 'Verifique os campos destacados.' },
  INTERNAL_ERROR: {
    status: 500,
    message: 'Não foi possível concluir a operação. Tente novamente.',
  },
} as const;

export type ErrorCode = keyof typeof ERROR_CATALOG;
