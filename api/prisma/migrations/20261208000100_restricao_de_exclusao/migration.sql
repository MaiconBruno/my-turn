-- Rede de segurança contra reserva sobreposta no mesmo recurso individual (ADR 0003).
-- `[)` deixa uma reserva começar exatamente quando a outra termina.
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE reservation_status_control
  ADD CONSTRAINT reservation_no_overlap
  EXCLUDE USING gist (
    resource_id WITH =,
    tstzrange(period_start, period_end, '[)') WITH &&
  )
  WHERE (occupies_slot AND is_exclusive);
