# CLAUDE.md — Falqon (raiz)

Sistema web interno de gerenciamento e reserva de recursos compartilhados (salas, estações de trabalho, veículos e equipamentos), com equipes, aprovação por gerente, notificações internas e auditoria.

Este arquivo diz **como trabalhar aqui**. Ele aponta para `docs/`, e nunca copia regra de negócio: regra duplicada envelhece em um dos lados.

## Mapa de pastas

```
docs/        o quê e por quê (regras, requisitos, modelagem, decisões)
markdown/    acompanhamento (roadmap e histórico)
.claude/     settings e skills do projeto
api/         back-end Nest.js      → leia api/CLAUDE.md
web/         front-end React       → leia web/CLAUDE.md
```

## Onde procurar cada coisa

| Pergunta | Arquivo |
|---|---|
| Qual é a regra? | `docs/casos-de-uso.md` (seção 3) |
| Esse requisito existe? | `docs/requisitos.md` |
| Como o sistema é montado? | `docs/arquitetura.md` |
| Que tabela, coluna, enum ou índice? | `docs/modelagem.md` |
| Como é o fluxo, passo a passo? | `docs/fluxos.md` |
| Quem pode fazer isso? | `docs/matriz-permissoes.md` |
| Que erro devolver, com que mensagem? | `docs/codigos-de-erro.md` |
| Como se chama isso no código? | `docs/glossario.md` |
| Por que não fizemos de outro jeito? | `docs/adr/` |
| O que falta? | `markdown/roadmap.md` |
| Onde paramos? | `markdown/history.md` |

**Ordem de leitura no início de uma sessão:** `markdown/history.md` (topo) → `markdown/roadmap.md` → o documento da área que a tarefa toca.

## Stack e portas

React + TypeScript + Vite (SPA), TanStack Router e Query, Shadcn/ui, react-hook-form + zod · Nest.js + Prisma, PostgreSQL 16 (`btree_gist`), Mailpit · Docker Compose.

`web` 47080 · `api` 47300 · `db` 47432 · Mailpit web 47025, SMTP 47125. Todas no `.env`.

## Comandos

Um comando único para cada coisa, no `Makefile` da raiz (a criar na fase 1):

```
make up | down | logs | migrate | seed | seed-dev | test | lint | check
```

`make check` roda lint, verificação de tipos e testes nas duas pastas. **É o critério objetivo de "terminei".**

## Regras de trabalho

- **Não criar feature que não está nos requisitos.** Se parecer necessária, proponha e registre antes de codar.
- **Não mudar decisão registrada em `docs/adr/`** sem propor uma nova ADR que substitua a anterior.
- **Validar estrutura e modelagem antes de gerar código em lote.** Primeiro o `schema.prisma`, depois os módulos.
- **Nada é apagado:** recurso é inativado, usuário é bloqueado ou anonimizado (RNF11).
- **Toda escrita de reserva é transacional** e passa pelas travas na ordem fixa: recursos (por id) → pessoas (por id).
- **Erros só pelo catálogo** de `docs/codigos-de-erro.md`. Nunca mensagem solta no código.
- **Datas:** regra de calendário sempre em `America/Sao_Paulo`; o banco grava em UTC (RNF19).
- **E-mail sempre mascarado** em auditoria e em log técnico, inclusive para o admin (RNF30).

## Convenção de idioma e nomes

- **Código em inglês:** arquivos, classes, tabelas, colunas, rotas da API, chaves de Query.
- **Português:** textos da interface, documentação, este contexto e mensagens de commit.
- **Rotas da URL do front em português** (`/reservas`, `/pendencias`), pastas de `features/` em inglês.
- A ponte entre os dois é `docs/glossario.md`. Antes de nomear uma entidade nova, confira lá; se não existir, acrescente.

## Rastreabilidade

Cite o UC/RF/RNF de origem em:

- nomes de teste — `RF26: recusa sala no horário de outra reserva da mesma pessoa`;
- mensagens de commit — `feat(reservas): aprovar reserva pendente (UC16)`;
- entradas do `history.md` e tarefas do `roadmap.md`.

## Commits e branches

- **Formato:** Conventional Commits em português. Tipos: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.
  Escopos: `reservas`, `recursos`, `equipes`, `usuarios`, `acesso`, `notificacoes`, `auditoria`, `configuracoes`, `infra`, `docs`.
- **Branches:** trabalho em `develop`; `main` recebe o que está pronto. Nada de commit direto na `main`.

## Definição de pronto

Uma tarefa só está pronta quando:

1. `make check` passa;
2. existe teste da regra que a tarefa implementa, citando o RF/RNF;
3. `markdown/history.md` e `markdown/roadmap.md` estão atualizados;
4. `docs/` está atualizado se a regra ou a modelagem mudou;
5. existe ADR nova se houve decisão de arquitetura.

A skill `fechar-tarefa` executa essa lista.

## Skills do projeto

Em `.claude/skills/`, uma pasta por skill: `novo-modulo-api`, `comando-de-reserva`, `migracao-prisma`, `nova-tela-web`, `teste-de-concorrencia`, `fechar-tarefa`.
