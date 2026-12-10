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
| [#1](https://github.com/MaiconBruno/my-turn/pull/1) | `docs/fase-0-contexto-e-documentacao` | `develop` | 1.8, regras de teste, commits, histórico e fluxo de PR | em develop | mergeado em 2026-12-08; inclui o commit do #2, o fluxo de PRs e este painel |
| [#2](https://github.com/MaiconBruno/my-turn/pull/2) | `chore/commits-testes-historico` | `develop` | 1.8 | em develop | mergeado em 2026-12-08, antes do #1; o commit é o mesmo que está no #1 |
| [#3](https://github.com/MaiconBruno/my-turn/pull/3) | `docs/fase-0-painel-de-prs` | `develop` | controle de PRs | em develop | mergeado em 2026-12-08; atualizou este painel: #1 e #2 em `develop` |
| [#4](https://github.com/MaiconBruno/my-turn/pull/4) | `docs/fase-0-pontos-de-validacao` | `develop` | 0.12 | em develop | mergeado; fecha os 9 pontos da seção 13; ADRs 0011 e 0012 |
| [#6](https://github.com/MaiconBruno/my-turn/pull/6) | `docs/fase-0-board-de-tarefas` | `develop` | board em `tasks/` e prompts do projeto | em develop | só documentação |

| [#23](https://github.com/MaiconBruno/my-turn/pull/23) | `docs/tasks-por-feature` | `develop` | regra de registro no `CLAUDE.md` e board de `tasks/` por feature, com `card.md` e `roadmap.md` por tarefa | em develop | sai de `develop`, independente dos PRs #21 e #22 |
## Fase 1 — Infraestrutura local

| PR | Branch | Destino | Tarefas | Status | Observação |
|---|---|---|---|---|---|
| [#5](https://github.com/MaiconBruno/my-turn/pull/5) | `feat/fase-1-infraestrutura` | `develop` | 1.1 a 1.7, 1.9 a 1.12 | em develop | ambiente Docker, esqueletos de `api/`, `web/` e `e2e/`, cobertura de 95%; [revisão](https://github.com/MaiconBruno/my-turn/pull/5#issuecomment-7529104845): `make check` falhava no lint do `web/` em clone limpo; itens corrigidos e mergeado |
| [#16](https://github.com/MaiconBruno/my-turn/pull/16) | `chore/optimize-context` | `develop` | optimize context: arquivos irrelevantes fora da leitura do Claude Code | em develop | só configuração; mergeado |

## Fase 2 — Banco

| PR | Branch | Destino | Tarefas | Status | Observação |
|---|---|---|---|---|---|
| [#7](https://github.com/MaiconBruno/my-turn/pull/7) | `feat/fase-2-banco` | `develop` | 2.1 a 2.8 | em develop | mergeado em 2026-12-08; também recupera o histórico da fase 1; a 2.9 fica para a fase 3; [revisão](https://github.com/MaiconBruno/my-turn/pull/7#issuecomment-7530757680): pontos corrigidos |

## Fase 3 — Acesso

| PR | Branch | Destino | Tarefas | Status | Observação |
|---|---|---|---|---|---|
| [#8](https://github.com/MaiconBruno/my-turn/pull/8) | `feat/fase-3-login` | `develop` | 2.9, 3.1, 3.3, 3.4, 3.7, 3.11, partes da 3.6 e 3.12 | em develop | mergeado em 2026-12-08, depois do #7; [revisão](https://github.com/MaiconBruno/my-turn/pull/8#issuecomment-7530758254): pontos corrigidos, limite de login por IP adiado (BE-30); ADR 0013 aceita; [nova revisão](https://github.com/MaiconBruno/my-turn/pull/8#issuecomment-7531457303): três problemas novos, corrigidos no #10 |
| [#9](https://github.com/MaiconBruno/my-turn/pull/9) | `docs/fase-3-painel-de-prs` | `develop` | controle de PRs | fechado | sem merge: a atualização do painel foi junto no #10 |
| [#10](https://github.com/MaiconBruno/my-turn/pull/10) | `fix/fase-3-login-revisao` | `develop` | correções da segunda revisão do #8 | em develop | surrogate no login, recusa de origem fora da auditoria e 429 em `/auth/me`; limite do `/me` anônimo mantido em 30 por minuto |

## Fase 4 — Pessoas e equipes

| PR | Branch | Destino | Tarefas | Status | Observação |
|---|---|---|---|---|---|
| [#12](https://github.com/MaiconBruno/my-turn/pull/12) | `feat/painel-administrativo` | `develop` | painel do admin: partes das fases 3 a 7 (3.2, 3.9, 4.1 a 4.6, 5.1, 5.2, 5.4, 5.9, 5.16, 6.1 a 6.8, 7.1 a 7.4) | em develop | listado só aqui, embora atravesse as fases 3 a 7; [revisão](https://github.com/MaiconBruno/my-turn/pull/12#issuecomment-7535468843): pontos corrigidos, mergeado em 2026-12-08; as duas regras em aberto seguem no #13 |
| [#13](https://github.com/MaiconBruno/my-turn/pull/13) | `feat/capacidade-e-convites` | `develop` | capacidade conta o dono (RF32) e anonimizar cancela convites (3.14, 5.17); um único administrador (3.15) | em develop | [revisão](https://github.com/MaiconBruno/my-turn/pull/13#issuecomment-7536321103): pontos corrigidos; a 3.15 foi definida depois da revisão; mergeado |
| [#15](https://github.com/MaiconBruno/my-turn/pull/15) | `feat/painel-do-gerente` | `develop` | painel do gerente: 3.5, 4.3 a 4.6, 7.2 e partes da 3.9, 4.1 e 4.2 | em develop | revisado por subagente, pontos corrigidos; mergeado |

## Fase 5 — Recursos, configurações e reservas

| PR | Branch | Destino | Tarefas | Status | Observação |
|---|---|---|---|---|---|
| [#17](https://github.com/MaiconBruno/my-turn/pull/17) | `feat/colaborador` | `develop` | painel do colaborador: 3.6, 3.8, 3.10, 3.12, 3.13, 5.1, 5.3, 5.5 a 5.16, 7.1, 7.4 | em develop | atravessa as fases 3, 5 e 7; revisado por subagente, pontos corrigidos; mergeado |

## Trabalho fora de fase

| PR | Branch | Destino | Tarefas | Status | Observação |
|---|---|---|---|---|---|
| [#21](https://github.com/MaiconBruno/my-turn/pull/21) | `refactor/componentes-globais` | `develop` | sistema de design (RNF14): tokens com contraste AA, componentes Shadcn, grade bento, favicon e vitrine `/componentes` | em develop | mergeado em develop (commit e5a9db1); a etapa 2 e a documentação ficaram de fora e entram pelo #24 |
| [#24](https://github.com/MaiconBruno/my-turn/pull/24) | `refactor/componentes-globais` | `develop` | sistema de design, sidebar e cartões bento: etapas 1 e 2, ADR 0015, RNF32 e RNF33 (RNF14, RNF02, RNF33) | em develop | junta #21 e #22 e incorpora `develop` (`799f523`) |
| [#27](https://github.com/MaiconBruno/my-turn/pull/27) | `docs/ui-fecha-r8` | `develop` | fecha a R.8: registros nos roadmaps, no painel e no histórico (RF22, RNF14, RNF33) | em develop | só documentação |
| [#26](https://github.com/MaiconBruno/my-turn/pull/26) | `refactor/ui-agenda-pt2` | `develop` | R.8 pt2: agenda em grade de horas, chips no mês, botão Hoje, cartão neutro, título abreviado, vitrine e contraste (RF22, RNF14, RNF32, RNF33) | em develop | mergeado em `develop` (`5f00da1`); celular conferido pela pessoa responsável; fecha a R.8 |
| [#25](https://github.com/MaiconBruno/my-turn/pull/25) | `refactor/ui-calendario-timeline` | `develop` | calendário, agenda do recurso e timeline de notificações no bento (R.8 etapas 1 a 3; RF22, RF43, RNF14, RNF33) | em develop | o #24 foi mergeado em `develop` (`aa5aec0`), então o PR foi retargetado de `refactor/componentes-globais` para `develop`, sem conflito; a etapa 4 (vitrine e registro em FE-09, FE-10 e FE-13) e as verificações de E2E seguem em um PR seguinte (pt2), conforme o [roadmap da R.8](../tasks/ui/R8-calendario-agenda-timeline/roadmap.md) |
| [#22](https://github.com/MaiconBruno/my-turn/pull/22) | `refactor/ui-fase-2-estrutura-compartilhada` | `refactor/componentes-globais` | estrutura compartilhada (RNF14, RNF02): sidebar, Page/Section em cartão, QueryList e campos sem borda | mergeado na base | mergeado em `refactor/componentes-globais`, não em develop; entra em develop pelo #24 |

## Fase 6 — Impacto em reservas

Nenhum PR ainda.

## Fase 7 — Pendências, notificações e auditoria

Nenhum PR ainda.

## Fase 8 — Fechamento

Nenhum PR ainda.

---

## Entregas avulsas (fora das fases)

| PR | Branch | Destino | Tarefas | Status | Observação |
|---|---|---|---|---|---|
| [#18](https://github.com/MaiconBruno/my-turn/pull/18) | `app-v1` | `develop` | 8.7 | fechado | sem merge: a branch foi renomeada e o PR reaberto como #19 |
| [#19](https://github.com/MaiconBruno/my-turn/pull/19) | `feat/versao-piloto` | `develop` | 8.7 | em develop | versão piloto: `make get-account`, log do limite de requisições e `.env.example`; revisão por subagente corrigida no mesmo PR |
| [#56](https://github.com/MaiconBruno/my-turn/pull/56) | `chore/infra-make-dev` | `feat/fe18-mapa-sala-individual` (empilhado; retargetar para `develop` quando o #55 for mergeado) | `make dev` | em develop | mergeado na branch do #55 e levado a `develop` com ele em 2026-12-09 |

---

## Fase 9 — Mapas de reserva

| PR | Branch | Destino | Tarefas | Status | Observação |
|---|---|---|---|---|---|
| [#53](https://github.com/MaiconBruno/my-turn/pull/53) | `feat/be31-modo-ocupacao-espaco` | `develop` | BE-31 (ADR 0016, RF87) | em develop | leva também o limite de processos dos testes |
| [#54](https://github.com/MaiconBruno/my-turn/pull/54) | `feat/be32-ocupacao-do-dia` | `develop` | BE-32 (ADR 0016, RF86, RNF12) | em develop | leitura de ocupação do recurso no dia |
| [#55](https://github.com/MaiconBruno/my-turn/pull/55) | `feat/fe18-mapa-sala-individual` | `develop` | FE-18 (ADR 0016, RF86) | em develop | mergeado em 2026-12-09; `SpaceMap` e mapa da sala individual, com o `make dev` do #56; a planta vista de cima chegou depois do merge e vai no #57 |
| [#57](https://github.com/MaiconBruno/my-turn/pull/57) | `feat/fe18-reserva-pelo-mapa` | `develop` | FE-18 (ADR 0018, RF86, RF22, UC13, UC14) | em develop | planta vista de cima sem a lista; período antes do mapa e reserva no próprio mapa, sem lugar clicável; layout da tela do recurso e horários da agenda |
| [#58](https://github.com/MaiconBruno/my-turn/pull/58) | `feat/ui-ajustes-recursos` | `develop` | FE-23, FE-07 (UC13, UC14, RF21, RNF14, RNF16) | em develop | categorias em cartões, passos com linha de progresso e voltar, mesma disposição das salas nos outros fluxos, carregamento e error boundary |
| [#59](https://github.com/MaiconBruno/my-turn/pull/59) | `feat/reservas-nova-reserva-no-mapa` | `develop` | FE-11, FE-18, FE-23 (ADR 0019, UC13, UC14, UC20, UC21, RF86) | em develop | lista de reservas em cartões, reserva no mapa em "Nova reserva" com popup de confirmação, tela do recurso só com a agenda |
| [#60](https://github.com/MaiconBruno/my-turn/pull/60) | `feat/ui-perfil` | `develop` | tela de perfil (UC33, RF66) | em develop | cartão de conta e formulários lado a lado; leva o registro da ADR 0019 e a correção do E2E do UC17 |
| [#61](https://github.com/MaiconBruno/my-turn/pull/61) | `fix/reservas-alterar-so-horario` | `develop` | FE-10, FE-11 (UC17, RF35) | em develop | alterar reserva muda só o período, com o cartão do recurso reservado |
| [#62](https://github.com/MaiconBruno/my-turn/pull/62) | `docs/preview-visual-readme` | `develop` | preview visual das telas no README | em develop | só documentação e imagens |

## Promoções para `main`

| PR | De → para | Inclui | Validado por | Data |
|---|---|---|---|---|
| [#11](https://github.com/MaiconBruno/my-turn/pull/11) | `develop` → `main` | fases 0 a 2 e login (#1 a #8 e #10); mergeado | pessoa responsável (pediu a abertura) | 2026-12-08 |
| [#14](https://github.com/MaiconBruno/my-turn/pull/14) | `develop` → `main` | painel do administrador (#12, #13); mergeado | pessoa responsável | 2026-12-08 |
| [#28](https://github.com/MaiconBruno/my-turn/pull/28) | `develop` → `main` | redesenho visual e R.8 (#21 a #27); mergeado | pessoa responsável (pediu a abertura) | 2026-12-09 |
| [#63](https://github.com/MaiconBruno/my-turn/pull/63) | `develop` → `main` | #41 a #62; mergeado | pessoa responsável (pediu a abertura) | 2026-12-10 |

## Publicação

| PR | Branch | Destino | Tarefas | Status | Observação |
|---|---|---|---|---|---|
| [#81](https://github.com/MaiconBruno/my-turn/pull/81) | `chore/deploy-vercel` | `develop` | publicação (RNF17, ADR 0022) | em main | `web/vercel.json` e ADR 0022; mergeado em 2026-12-10 e promovido pelo #82 |
| [#82](https://github.com/MaiconBruno/my-turn/pull/82) | `develop` | `main` | promoção da publicação | em main | mergeado em 2026-12-10 |
| [#83](https://github.com/MaiconBruno/my-turn/pull/83) | `chore/manter-api-acordada` | `develop` | publicação (ADR 0022) | aberto | workflow que chama `/api/health` a cada 10 minutos |

## Plano das pendências (`markdown/plano-pendencias.md`)

| PR | Branch | Destino | Tarefas | Status | Observação |
|---|---|---|---|---|---|
| [#30](https://github.com/MaiconBruno/my-turn/pull/30) | `docs/reconcilia-board-e-plano` | `develop` | reconciliação do board, plano e definições | em develop | só documentação |
| [#31](https://github.com/MaiconBruno/my-turn/pull/31) | `feat/ui-auditoria-acao-em-portugues` | `develop` | 7.5, FE-15 | em develop | ação da auditoria em português |
| [#32](https://github.com/MaiconBruno/my-turn/pull/32) | `test/e2e-uc04-uc06-uc31` | `develop` | E2E de UC31, UC04, UC06 | em develop | fecha BE-11, BE-13, BE-14, FE-04, FE-05, FE-06 |
| [#33](https://github.com/MaiconBruno/my-turn/pull/33) | `feat/infra-scalar-api-docs` | `develop` | 8.5, BE-28 | em develop | Scalar em `/api/docs`, só em desenvolvimento |
| [#34](https://github.com/MaiconBruno/my-turn/pull/34) | `feat/ui-fe-02-componentes-compartilhados` | `develop` | FE-02 | em develop | `BlockedNotice` compartilhado (RF80) |
| [#35](https://github.com/MaiconBruno/my-turn/pull/35) | `feat/infra-be-29-revisao-final-api` | `develop` | BE-29, 8.2 a 8.4 (API) | em develop | catálogo x docs, desempenho no volume de referência, máscara no logger |
| [#36](https://github.com/MaiconBruno/my-turn/pull/36) | `docs/regra-atualizar-documentacao` | `develop` | regra de processo | em develop | atualizar a documentação ao fechar toda rotina |
| [#37](https://github.com/MaiconBruno/my-turn/pull/37) | `docs/painel-prs-34-35-36` | `develop` | painel de PRs | em develop | corrige as linhas "a abrir" |
| [#38](https://github.com/MaiconBruno/my-turn/pull/38) | `feat/infra-be-29-revisao-final-api` | `develop` | documentação da BE-29 e do Scalar | em develop | commit que ficou fora do #35 |
| [#39](https://github.com/MaiconBruno/my-turn/pull/39) | `docs/painel-pr-38` | `develop` | painel de PRs e situação do plano | em develop | registra o #37 e o #38 |
| [#41](https://github.com/MaiconBruno/my-turn/pull/41) | `docs/planejamento-mapas-e-redesenho` | `develop` | cards R.5, R.6, R.7, R.9 e fase 9 (BE-31, BE-32, FE-18 a FE-24), ADR 0016 e 0017 | em develop | só documentação; ADRs 0016 e 0017 aceitas pela pessoa responsável |
| [#42](https://github.com/MaiconBruno/my-turn/pull/42) | `refactor/ui-r5-wrappers-shadcn` | `develop` | R.5 | em develop | wrappers Shadcn nos painéis feitos à mão |
| [#43](https://github.com/MaiconBruno/my-turn/pull/43) | `refactor/ui-r9-campos-padronizados` | `refactor/ui-r5-wrappers-shadcn` (empilhado; retargetar para `develop` quando o #42 for mergeado) | R.9 | em develop (pelo #44) | campos sem borda e `Textarea` (ADR 0017); chega à `develop` pelo #44 |
| [#44](https://github.com/MaiconBruno/my-turn/pull/44) | `refactor/ui-r5-wrappers-shadcn` | `develop` | R.9 | em develop | leva o R.9 (#43) à `develop`; o #43 foi mergeado na branch do R.5 depois do #42 |
| [#45](https://github.com/MaiconBruno/my-turn/pull/45) | `feat/ui-r7-toast-sonner` | `refactor/ui-r5-wrappers-shadcn` (empilhado; retargetar para `develop` quando o #44 for mergeado) | R.7 | em develop (pelo #44) | toast de sucesso com `sonner` |
| [#46](https://github.com/MaiconBruno/my-turn/pull/46) | `refactor/ui-r6-1-recursos-e-reservas` | `develop` | R.6, parte 1 | em develop | Home, recursos e reservas em bento |
| [#47](https://github.com/MaiconBruno/my-turn/pull/47) | `refactor/ui-r6-2-pendencias-equipes-usuarios` | `develop` | R.6, parte 2 | em develop | pendências, equipes e usuários em bento; leva também a correção do build do `web` (`errors.test.ts`), que ficou fora do #46 |
| [#48](https://github.com/MaiconBruno/my-turn/pull/48) | `refactor/ui-r6-3-notificacoes-perfil-auditoria-config` | `refactor/ui-r6-2-pendencias-equipes-usuarios` (empilhado sobre o #47; retargetado e mergeado) | R.6, parte 3 | em develop | notificações, auditoria e configurações em bento |
| [#49](https://github.com/MaiconBruno/my-turn/pull/49) | `refactor/ui-r6-4-autenticacao` | `refactor/ui-r6-3-notificacoes-perfil-auditoria-config` (empilhado sobre o #48; retargetado e mergeado) | R.6, parte 4 | em develop | telas de autenticação em bento |
| #50 | `refactor/ui-r10-aplicar-componentes-vitrine` | `develop` | R.10; leva também o registro do R.6 concluído | mergeado | erros por `AlertText`, `StatusBadge` nas listas, correção `canceled`, `DateField` com calendário |
| #51 | `refactor/ui-fe16-responsividade` | `develop` | FE-16 (RNF14) | mergeado | horários de funcionamento e nomes longos de equipe quebram linha no celular |
| #52 | `refactor/ui-fe17-mensagens-privacidade` | `develop` | FE-17 (RNF15, RNF16, RNF20, RNF30) | mergeado | seção 9 do catálogo e teste que a cobra |
| [#65](https://github.com/MaiconBruno/my-turn/pull/65) | `feat/fe19-mesa-compartilhada` | `develop` | FE-19 (9.4) | em develop | criar mesa compartilhada pela tela e lugares livres na agenda |
| [#66](https://github.com/MaiconBruno/my-turn/pull/66) | `feat/fe20-sala-reuniao` | `develop` | FE-20 (9.5) | em develop | cadeiras acompanham dono e participantes; mergeado em 2026-12-10 |
| [#67](https://github.com/MaiconBruno/my-turn/pull/67) | `feat/fe21-fe22-perifericos-veiculos` | `develop` | FE-21, FE-22 (9.6, 9.7) | em develop | modelo e placa na lista, disponibilidade no período; mergeado em 2026-12-10 |
| [#68](https://github.com/MaiconBruno/my-turn/pull/68) | `test/fe24-e2e-mapas` | `develop` | FE-24 (9.9) | em develop | E2E das cinco visualizações; mergeado em 2026-12-10 |
| [#69](https://github.com/MaiconBruno/my-turn/pull/69) | `docs/fechamento-fases-8-9` | `develop` | 8.1, 8.2, 8.4, R.10, FE-23; pendências | em develop | E2E em 320 px, ajustes de celular e documento de pendências; mergeado em 2026-12-10 |
| [#70](https://github.com/MaiconBruno/my-turn/pull/70) | `feat/decisoes-pendencias` | `develop` | FE-18, FE-21, RF81 | em develop | mesa em pé, caixa de equipamentos, nome nos motivos; mergeado em 2026-12-10 |
| [#71](https://github.com/MaiconBruno/my-turn/pull/71) | `feat/paginacao-filtros-calendario` | `develop` | FE-25 a FE-28, BE-33 (10.1 a 10.5) | em develop | paginação no backend, filtros de reservas, calendário e ajustes de tela; mergeado em 2026-12-10 |
| [#72](https://github.com/MaiconBruno/my-turn/pull/72) | `fix/pequenos-ajustes` | `develop` | UC25, UC26, UC28, RF16, RF50, RF81, RF90, RF91, RNF14 | em develop | excluir, busca por nome, calendário visível, equipes em cartões e detalhe, desenhos 3D, saudação no menu; mergeado em 2026-12-10 |
| [#73](https://github.com/MaiconBruno/my-turn/pull/73) | `docs/atualizar-documentacao` | `develop` | documentação central | em develop | README, arquitetura, modelagem, glossário, UC25, CLAUDE.md, pendências, ADR 0014 aceita; mergeado em 2026-12-10 |
| [#74](https://github.com/MaiconBruno/my-turn/pull/74) | `docs/atualizar-capturas` | `develop` | documentação das telas (sem tarefa de fase) | em develop; mergeado em 2026-12-10 | capturas refeitas (colaborador, gerente e admin), README, PREVIEW e DESTAQUES; FE-16 e INF-06 marcadas como feitas; README separado por perfil, com capturas do administrador |
| [#75](https://github.com/MaiconBruno/my-turn/pull/75) | `feat/fase-10-login-animado` | `develop` | FE-29 (10.6) e versão 1.0.0 | em develop; mergeado em 2026-12-10 | login animado, painel em "Esqueci minha senha", nome Falqon My Turn; merge com squash |
| [#76](https://github.com/MaiconBruno/my-turn/pull/76) | `develop` | `main` | promoção da versão 1.0.0 | em main | mergeado em 2026-12-10; falta a tag `v1.0.0` |
| [#78](https://github.com/MaiconBruno/my-turn/pull/78) | `fix/resolver-pendencias` | `develop` | RF77, UC28, RNF30, RNF31, RNF36 | em develop; mergeado em 2026-12-10 | resolve o que dava das pendências e remove `markdown/pendencias.md` |
| [#79](https://github.com/MaiconBruno/my-turn/pull/79) | `develop` | `main` | promoção das pendências resolvidas | aberto | aguarda o merge da pessoa responsável, como merge commit |
| [#80](https://github.com/MaiconBruno/my-turn/pull/80) | `chore/sincronizar-main` | `develop` | sincronização com a `main` | aberto | resolve o conflito do #79; merge commit |
