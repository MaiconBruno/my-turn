-- Índices únicos parciais (docs/modelagem.md, seção 4.1).

-- Um convite ativo por e-mail.
CREATE UNIQUE INDEX invitations_one_active_per_email
  ON invitations (email)
  WHERE accepted_at IS NULL AND canceled_at IS NULL;

-- Uma transferência pendente por colaborador (RF68).
CREATE UNIQUE INDEX team_transfers_one_pending_per_user
  ON team_transfers (user_id)
  WHERE status = 'pending';

-- Um pedido pendente por equipe e gerente de destino.
CREATE UNIQUE INDEX team_manager_requests_one_pending
  ON team_manager_requests (team_id, to_manager_id)
  WHERE status = 'pending';
