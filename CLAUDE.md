# CLAUDE.md — Falqon My Turn (raiz)

Sistema web interno de gerenciamento e reserva de recursos compartilhados (salas, estações de trabalho, veículos e equipamentos), com equipes, aprovação por gerente, notificações internas e auditoria.

Este arquivo diz **como trabalhar aqui**. Ele aponta para `docs/`, e nunca copia regra de negócio: regra duplicada envelhece em um dos lados.

## Mapa de pastas

```
docs/        o quê e por quê (regras, requisitos, modelagem, decisões)
tasks/       board por feature: uma pasta por tarefa, com card.md (o quê e por quê) e roadmap.md (status e entregas)
markdown/    acompanhamento (roadmap, histórico e controle de PRs)
.claude/     settings e skills do projeto
.husky/      hooks de git: commitlint e histórico obrigatório (ADR 0010)
api/         back-end Nest.js      → leia api/CLAUDE.md
web/         front-end React       → leia web/CLAUDE.md
e2e/         testes de ponta a ponta com Playwright (ADR 0009)
docker/      arquivos de apoio ao docker-compose.yml (criação do banco, make dev e E2E)
```

Na raiz há um `package.json` **só com ferramentas de repositório** (husky, commitlint). Depois de clonar: `npm install` na raiz.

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
| Como testar e quanto cobrir? | `docs/adr/0009-estrategia-de-testes-e-cobertura.md` |
| O que falta? | `markdown/roadmap.md` |
| Onde paramos? | `markdown/history.md` |
| Que PR está aberto, em `develop` ou em `main`? | `markdown/pull-requests.md` |

**Ordem de leitura no início de uma sessão:** `markdown/history.md` (topo) → `markdown/roadmap.md` → o documento da área que a tarefa toca.

## Stack e portas

React + TypeScript + Vite (SPA), TanStack Router e Query, Shadcn/ui, sonner (toast), react-hook-form + zod · Nest.js + Prisma, PostgreSQL 16 (`btree_gist`), Mailpit · Docker Compose.

`web` 47080 (hot-reload do `make dev`: 47090) · `api` 47300 · `db` 47432 · Mailpit web 47025, SMTP 47125. Todas no `.env`.

## Comandos

Um comando único para cada coisa, no `Makefile` da raiz (`make` sozinho lista todos):

```
make install | env | up | dev | down | logs | migrate | seed | seed-dev
make lint | typecheck | test | test-cov | test-integration | test-e2e | check
```

`make check` roda lint e verificação de tipos (`api/`, `web/`, `e2e/`) e testes **com cobertura** em `api/` e `web/` (falha abaixo de 95%) e os testes de integração da API. Roda no host; a integração precisa do Postgres no ar (`docker compose up -d db`) e do `.env`. **É o critério objetivo de "terminei".** `make test-e2e` sobe um ambiente próprio, roda o Playwright e apaga tudo ao final, sem tocar no banco do `make up` (ADR 0014; o Chromium do Playwright se instala uma vez com `npm --prefix e2e run browsers`). `make dev` roda API e front no host com hot-reload (banco e Mailpit no Docker). O motor do compose é configurável: `make up COMPOSE="podman compose"`.

## Regras de trabalho

- **Não criar feature que não está nos requisitos.** Se parecer necessária, proponha e registre antes de codar.
- **Toda feature nova nasce com teste, na mesma tarefa.** Sem teste, a feature não existe. Veja "Testes" abaixo.
- **Toda mudança no projeto é registrada, sem exceção.** Código, documento, regra, ADR, configuração, dependência ou decisão tomada em conversa: entrada nova no topo de `markdown/history.md`, no mesmo commit. O hook `pre-commit` recusa commit sem ela.
- **Ao terminar qualquer rotina, atualize a documentação, sempre.** Passe por `README.md`, `docs/`, os `CLAUDE.md` e as ADRs que a mudança toca e corrija o que ficou velho (aviso de status, comando, rota, regra, exemplo). Se nada precisa mudar, diga isso na entrada do `history.md`. Registro em `history.md` e roadmap não substitui isso.
- **Mudou uma tarefa, atualize o roadmap dela no mesmo commit:** `tasks/<feature>/<CARD>-<nome>/roadmap.md` (status e entregas), a linha dela em `markdown/roadmap.md` (fase) e no índice `tasks/README.md`. Mudou só a definição, atualize o `card.md`.
- **Board em `tasks/` por feature.** Cada tarefa tem uma pasta própria, `tasks/<feature>/<CARD>-<nome>/`, com `card.md` e `roadmap.md`. Não crie card solto na raiz de `tasks/` nem junte tarefas numa pasta de área.
- **Não mudar decisão registrada em `docs/adr/`** sem propor uma nova ADR que substitua a anterior.
- **Validar estrutura e modelagem antes de gerar código em lote.** Primeiro o `schema.prisma`, depois os módulos.
- **Nada é apagado:** recurso é inativado, usuário é bloqueado ou anonimizado (RNF11).
- **Toda escrita de reserva é transacional** e passa pelas travas na ordem fixa: recursos (por id) → pessoas (por id).
- **Erros só pelo catálogo** de `docs/codigos-de-erro.md`. Nunca mensagem solta no código.
- **Datas:** regra de calendário sempre em `America/Sao_Paulo`; o banco grava em UTC (RNF19).
- **E-mail sempre mascarado** em auditoria e em log técnico, inclusive para o admin (RNF30).
- **Nunca registrar segredo** (RNF31): senha, token, cookie ou link de convite e de redefinição não vão para log, auditoria nem log do Nginx. Rota nova com token na URL entra, na mesma tarefa, em `api/src/common/privacy/redact-path.ts` e em `web/nginx.conf`.
- **Nada além do pedido:** nenhum log, envio, coleta ou exposição de dado que os requisitos não pedem. Se parecer necessário, pergunte antes.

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

## Testes (ADR 0009)

| Camada | Onde | Ferramenta |
|---|---|---|
| Unitário da API | `api/src/**/*.spec.ts`, ao lado do arquivo | Jest |
| Unitário e componente do front | `web/src/**/*.test.ts(x)`, ao lado do arquivo | Vitest + React Testing Library + MSW |
| Integração | `api/test/integration/` | Jest + Postgres real do Docker |
| Ponta a ponta | `e2e/` | Playwright |

- **Cobertura mínima de 95%** em linhas, ramos, funções e instruções, **em `api/` e em `web/` separadamente**. Abaixo disso o teste falha, e `make check` falha junto.
- **E2E cobre caso de uso, não linha:** todo UC marcado `feito` no roadmap tem ao menos um teste em `e2e/` com o UC no nome.
- **O que cada feature nova exige:**

  | Se a tarefa cria | Então cria também |
  |---|---|
  | regra, helper, service | teste unitário de cada regra e de cada recusa |
  | comando de reserva ou trava | teste de integração (skill `teste-de-concorrencia`) |
  | tela, formulário ou componente | teste com React Testing Library (skill `nova-tela-web`) |
  | fluxo completo de um UC | teste E2E em `e2e/` |
  | correção de bug | teste que falhava antes da correção |

- **Proibido:** baixar o limite de cobertura, acrescentar exclusão de cobertura fora da lista da ADR 0009, `it.skip`/`test.only` no commit, teste sem asserção que importe.

## Commits e branches (ADR 0010)

- **Formato:** Conventional Commits em português, `tipo(escopo): descrição (UC/RF)`. **Cabeçalho com no máximo 100 caracteres**; corpo e rodapé com linhas de até 100. Escopo obrigatório, descrição sem ponto final.
- **Tipos:** `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, `ci`, `perf`, `style`, `revert`.
- **Escopos:** `reservas`, `recursos`, `equipes`, `usuarios`, `acesso`, `notificacoes`, `auditoria`, `configuracoes`, `infra`, `docs`, `testes`, `ui`. Escopo novo muda `commitlint.config.mjs` e esta lista juntos.
- **Conferido pela máquina:** o hook `commit-msg` roda o commitlint; o `pre-commit` exige `markdown/history.md` no commit. **Nunca `--no-verify`.**
- **Branches:** cada entrega sai de `develop` numa branch própria e volta por PR para `develop`. O PR de `develop` para `main` só é aberto depois que as alterações forem validadas pela pessoa responsável. Nada de commit direto na `main`.
- **Controle de PRs:** toda execução de fase, ou de tarefa dentro dela, atualiza `markdown/pull-requests.md` no mesmo commit — PR aberto, status, merge, fechamento ou promoção para `main`.

## Histórico

`markdown/history.md` é a memória do projeto. **Uma entrada por alteração ou definição**, a mais recente no topo — não por sessão. Vale para código, documentação, ADR, configuração, dependência e decisão tomada em conversa que ainda não virou código.

Formato (o mesmo da skill `fechar-tarefa`): data e título · o que foi feito (com UC/RF) · decisões e ADRs · arquivos principais · pendente. Várias entradas no mesmo dia são normais.

## Definição de pronto

Uma tarefa só está pronta quando:

1. `make check` passa, com cobertura ≥ 95% em `api/` e `web/`;
2. existe teste de toda feature nova da tarefa, citando o UC/RF/RNF — unitário, componente, integração ou E2E, conforme a tabela de "Testes";
3. `markdown/history.md` tem a entrada nova no topo, `markdown/roadmap.md` está atualizado e `markdown/pull-requests.md` registra o PR da entrega;
4. a documentação foi revisada e atualizada (`README.md`, `docs/`, `CLAUDE.md`, ADR), e a entrada do `history.md` diz o que foi atualizado ou que nada precisou mudar;
5. existe ADR nova se houve decisão de arquitetura.

A skill `fechar-tarefa` executa essa lista.

## Skills do projeto

Em `.claude/skills/`, uma pasta por skill: `novo-modulo-api`, `comando-de-reserva`, `migracao-prisma`, `nova-tela-web`, `teste-de-concorrencia`, `fechar-tarefa`.
