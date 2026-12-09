-- ADR 0016, RF86, RF87: tipo de espaço e modo de ocupação do recurso.

-- CreateEnum
CREATE TYPE "resource_layout" AS ENUM ('single', 'shared_table', 'meeting');

-- CreateEnum
CREATE TYPE "occupancy_mode" AS ENUM ('exclusive', 'shared_seats');

-- AlterTable: com DEFAULT, o recurso que já existe segue individual e exclusivo.
ALTER TABLE "resources"
  ADD COLUMN "layout" "resource_layout" NOT NULL DEFAULT 'single',
  ADD COLUMN "occupancy_mode" "occupancy_mode" NOT NULL DEFAULT 'exclusive';

-- Sala com mais de um lugar já era sala coletiva (RF31, RF32): vira sala de reunião.
UPDATE "resources" SET "layout" = 'meeting' WHERE "category" = 'room' AND "capacity" > 1;

-- Reforços que o Prisma não expressa (docs/modelagem.md, seção 4.4).

-- Mesa compartilhada é estação com ao menos 2 lugares, e só ela divide o horário (ADR 0016).
ALTER TABLE "resources"
  ADD CONSTRAINT "resources_shared_table_check"
  CHECK (
    ("layout" = 'shared_table') = ("occupancy_mode" = 'shared_seats')
    AND ("layout" <> 'shared_table' OR ("category" = 'workstation' AND "capacity" IS NOT NULL AND "capacity" >= 2))
  );

-- Sala de reunião é sala coletiva.
ALTER TABLE "resources"
  ADD CONSTRAINT "resources_meeting_check"
  CHECK ("layout" <> 'meeting' OR ("category" = 'room' AND "capacity" IS NOT NULL AND "capacity" > 1));
