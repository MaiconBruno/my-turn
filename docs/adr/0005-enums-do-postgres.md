# 0005 — Estados como enums do Postgres, não tabelas de domínio

- **Status:** aceita
- **Data:** 2026-12-08

## Contexto

Há muitos campos de valor fechado: papel do usuário, categoria do recurso, modo de reserva, status da reserva, status de transferência e de pedido de equipe, tipo de pedido, tipo de notificação, tipo e área de auditoria.

## Decisão

Todos são **enums do Postgres**, declarados no `schema.prisma`. A lista está em `docs/modelagem.md`, seção 3.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **Tabelas de domínio** (`reservation_statuses`, `roles`…) | Só valeriam se o administrador pudesse **criar** valores pela interface, o que não está no escopo. Cada valor novo aqui exige código novo de qualquer forma: uma categoria nova muda regras de reserva, um status novo muda a máquina de estados. A tabela daria flexibilidade que ninguém pode usar, ao custo de uma junção em cada consulta. |
| **`text` com `CHECK`** | O Prisma não geraria o tipo TypeScript, então o código perderia a verificação em tempo de compilação — que é metade do ganho. |
| **`text` livre** | Qualquer erro de digitação entra no banco e só aparece em produção. |
| **Enum só no TypeScript**, coluna `text` no banco | O banco deixaria de recusar valor inválido vindo de migração, script ou seed. |

## Consequências

- O tipo TypeScript vem do Prisma: o compilador recusa valor que não existe, e um `switch` sem um dos casos é apontado na compilação.
- **Acrescentar valor a um enum é migração** (`ALTER TYPE … ADD VALUE`), que no Postgres não roda dentro de transação com outras alterações. Na prática: um valor novo vai em uma migração sozinha.
- **Remover ou renomear valor é caro** (recriar o tipo). Por isso os nomes são escolhidos com cuidado e ficam no `docs/glossario.md` antes de entrar no schema.
- `request_status` é compartilhado entre `TEAM_TRANSFERS` e `TEAM_MANAGER_REQUESTS`: os dois têm exatamente o mesmo ciclo (`pending`, `accepted`, `refused`, `canceled`).
- **Revisita isso:** se o escopo passar a permitir que o administrador crie categorias de recurso.
