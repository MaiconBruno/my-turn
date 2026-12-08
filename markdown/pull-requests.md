# Controle de pull requests

Todos os PRs do projeto, por fase do roadmap. É o painel de "o que está em revisão, o que entrou em `develop` e o que já foi para `main`".

**Regra:** toda execução de fase, ou de tarefa dentro dela, atualiza este documento no mesmo commit: PR aberto, mudança de status, merge, fechamento ou promoção para `main`. Quem mantém é a sessão responsável pelos PRs; quem desenvolve avisa quando uma entrega está pronta.

## Fluxo

```
branch da entrega ──PR──▶ develop ──(validado pela pessoa responsável)──PR──▶ main
```

1. Cada entrega sai de `develop` numa branch própria: `<tipo>/fase-<n>-<descricao>`, por exemplo `feat/fase-3-login`.
2. O PR vai para `develop`, com título no formato de commit (até 100 caracteres) e as tarefas do roadmap que entrega.
3. Merge em `develop` só depois da revisão da pessoa responsável.
4. PR de `develop` para `main` só quando a pessoa disser que validou. Nunca automático.

## Status

| Status | Significado |
|---|---|
| `aberto` | aguardando revisão |
| `em ajuste` | revisão pediu mudança |
| `em develop` | merge feito em `develop`, aguardando validação |
| `em main` | promovido para `main` |
| `fechado` | fechado sem merge (o motivo vai na coluna de observação) |

---

## Fase 0 — Contexto e documentação

| PR | Branch | Destino | Tarefas | Status | Observação |
|---|---|---|---|---|---|
| [#1](https://github.com/MaiconBruno/my-turn/pull/1) | `docs/fase-0-contexto-e-documentacao` | `develop` | 1.8, regras de teste, commits, histórico e fluxo de PR | aberto | contém o commit do #2 e o fluxo de PRs; é o PR a manter |
| [#2](https://github.com/MaiconBruno/my-turn/pull/2) | `chore/commits-testes-historico` | `develop` | 1.8 | aberto | duplica parte do #1; candidato a fechar |

## Fase 1 — Infraestrutura local

Nenhum PR ainda.

## Fase 2 — Banco

Nenhum PR ainda.

## Fase 3 — Acesso

Nenhum PR ainda.

## Fase 4 — Pessoas e equipes

Nenhum PR ainda.

## Fase 5 — Recursos, configurações e reservas

Nenhum PR ainda.

## Fase 6 — Impacto em reservas

Nenhum PR ainda.

## Fase 7 — Pendências, notificações e auditoria

Nenhum PR ainda.

## Fase 8 — Fechamento

Nenhum PR ainda.

---

## Promoções para `main`

| PR | De → para | Inclui | Validado por | Data |
|---|---|---|---|---|
| — | — | — | — | — |
