-- Reforços que o Prisma não expressa (docs/modelagem.md, seção 4.4).

-- Período vazio não se sobrepõe a nada e escaparia de reservation_no_overlap (RNF06).
ALTER TABLE "reservation_status_control"
  ADD CONSTRAINT "reservation_status_control_period_check"
  CHECK ("period_end" > "period_start");

-- Só pendente e confirmada ocupam o horário (RF29).
ALTER TABLE "reservation_status_control"
  ADD CONSTRAINT "reservation_status_control_occupies_slot_check"
  CHECK ("occupies_slot" = ("status" IN ('pending', 'confirmed')));

-- 0 = domingo, 6 = sábado (RF20).
ALTER TABLE "business_hours"
  ADD CONSTRAINT "business_hours_weekday_check"
  CHECK ("weekday" BETWEEN 0 AND 6);
