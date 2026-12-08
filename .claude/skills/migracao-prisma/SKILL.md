---
name: migracao-prisma
description: Alterar o banco do Falqon com migração Prisma, incluindo o SQL manual que o schema não expressa (restrição de exclusão, índices únicos parciais, extensões) e a atualização de docs/modelagem.md. Use em qualquer mudança de tabela, coluna, enum, índice ou restrição.
---

# Migração Prisma

**Mudança de banco só por migração.** Nunca edite o banco à mão, nem altere uma migração já aplicada e versionada.

## 1. Antes

Leia `docs/modelagem.md`: ele é a fonte da modelagem e precisa descrever o estado final. Confirme o nome das colunas no `docs/glossario.md` — renomear coluna depois é caro.

## 2. Passo a passo

1. Edite `api/prisma/schema.prisma`.
2. Gere a migração: `npx prisma migrate dev --name <descricao-em-kebab-case>`.
3. **Abra o SQL gerado** e acrescente à mão o que o Prisma não expressa (seção 3).
4. Reaplique do zero para conferir que a migração sobe num banco vazio: `npx prisma migrate reset`.
5. Atualize `docs/modelagem.md`: tabela, enum, índice, restrição e o motivo.
6. `make check`.

## 3. O que o Prisma não expressa — vai como SQL manual

**Extensão e restrição de exclusão** (ADR 0003):

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE reservation_status_control
  ADD CONSTRAINT reservation_no_overlap
  EXCLUDE USING gist (
    resource_id WITH =,
    tstzrange(period_start, period_end, '[)') WITH &&
  )
  WHERE (occupies_slot AND is_exclusive);
```

**Índices únicos parciais** (`docs/modelagem.md`, seção 4.1):

```sql
CREATE UNIQUE INDEX invitations_one_active_per_email
  ON invitations (email)
  WHERE accepted_at IS NULL AND canceled_at IS NULL;

CREATE UNIQUE INDEX team_transfers_one_pending_per_user
  ON team_transfers (user_id)
  WHERE status = 'pending';

CREATE UNIQUE INDEX team_manager_requests_one_pending
  ON team_manager_requests (team_id, to_manager_id)
  WHERE status = 'pending';
```

## 4. Enums

Acrescentar valor é `ALTER TYPE … ADD VALUE`, que no Postgres **não roda na mesma transação** de outras alterações: coloque numa migração sozinha. Remover ou renomear valor exige recriar o tipo — evite, e acerte o nome na primeira vez (ADR 0005).

## 5. Regras

- **Nada de `DROP` em coluna com dado**, sem passo de migração de dados antes (ADR 0007).
- Coluna nova em tabela com dado: `NULL` ou com `DEFAULT`.
- Toda coluna de data é `timestamptz` (RNF19).
- Índice novo precisa de um motivo: a consulta que ele serve, com o RNF.
- Mudou algo que a `RESERVATION_AGENDA_VIEW` copia? Ajuste também o `projection/`.

## 6. Fechar

`make check`, `docs/modelagem.md` atualizado, depois a skill `fechar-tarefa`.
