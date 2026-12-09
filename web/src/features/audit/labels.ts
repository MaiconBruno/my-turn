export const TYPE_LABELS: Record<string, string> = {
  action: 'Ação de usuário',
  refusal: 'Recusa por regra',
  automatic: 'Ação automática',
  error: 'Erro técnico',
};

export const AREA_LABELS: Record<string, string> = {
  users: 'Usuários',
  teams: 'Equipes',
  resources: 'Recursos',
  reservations: 'Reservas',
  settings: 'Configurações',
};

export const ACTION_LABELS: Record<string, string> = {
  approval_requested: 'Aprovação solicitada',
  business_hours_changed: 'Horário de funcionamento alterado',
  category_rules_changed: 'Regras de categoria alteradas',
  invitation_canceled: 'Convite cancelado',
  invitation_mail_failed: 'Falha no envio do convite',
  invitation_resent: 'Convite reenviado',
  invitation_sent: 'Convite enviado',
  manager_request_accepted: 'Pedido de gerência aceito',
  manager_request_canceled: 'Pedido de gerência cancelado',
  manager_request_refused: 'Pedido de gerência recusado',
  manager_request_sent: 'Pedido de gerência enviado',
  member_added: 'Membro adicionado',
  member_moved: 'Membro movido de equipe',
  member_removed: 'Membro removido',
  participant_added: 'Participante adicionado',
  participant_left: 'Participante saiu',
  participant_removed: 'Participante removido',
  participants_changed: 'Participantes alterados',
  password_changed: 'Senha alterada',
  password_reset_email_failed: 'Falha no envio da redefinição de senha',
  profile_updated: 'Perfil atualizado',
  reservation_approved: 'Reserva aprovada',
  reservation_auto_canceled: 'Reserva cancelada automaticamente',
  reservation_canceled: 'Reserva cancelada',
  reservation_changed: 'Reserva alterada',
  reservation_created: 'Reserva criada',
  reservation_refused: 'Reserva recusada',
  reservation_updated: 'Reserva atualizada',
  resource_created: 'Recurso criado',
  resource_deactivated: 'Recurso inativado',
  resource_reactivated: 'Recurso reativado',
  resource_updated: 'Recurso atualizado',
  role_changed: 'Nível de acesso alterado',
  team_changed: 'Equipe alterada',
  team_created: 'Equipe criada',
  team_managers_changed: 'Gerentes da equipe alterados',
  transfer_accepted: 'Transferência aceita',
  transfer_canceled: 'Transferência cancelada',
  transfer_refused: 'Transferência recusada',
  transfer_requested: 'Transferência solicitada',
  user_anonymized: 'Usuário anonimizado',
  user_blocked: 'Usuário bloqueado',
  user_unblocked: 'Usuário desbloqueado',
};

export function actionLabel(action: string): string {
  return ACTION_LABELS[action] ?? action;
}
