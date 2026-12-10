# Roadmap

O que falta, por fase. A IA pega a próxima tarefa daqui, de cima para baixo. Status: `a fazer`, `em andamento`, `feito`.

Regra: uma fase não começa antes de a anterior estar fechada. Exceção registrada em 2026-12-08: o painel administrativo foi adiantado para a v1, a pedido da pessoa responsável; em seguida, também a pedido dela, o painel do gerente e o painel do colaborador. Dentro da fase, a ordem das tarefas é a ordem de dependência.

---

## Fase 0 — Contexto e documentação

**Objetivo:** qualquer pessoa ou IA que abra o repositório sabe o que construir, com que regra e por quê.

| # | Tarefa | Status | Origem |
|---|---|---|---|
| 0.1 | Estrutura de pastas da raiz, `api/` e `web/` | feito | arquitetura 3 |
| 0.2 | `README.md` com proposta, stack, portas e como rodar | feito | — |
| 0.3 | `CLAUDE.md` da raiz, de `api/` e de `web/` | feito | arquitetura 3.4.1 |
| 0.4 | `docs/casos-de-uso.md`, `requisitos.md`, `arquitetura.md` | feito | — |
| 0.5 | `docs/modelagem.md` com UML do banco, enums, índices e restrições | feito | arquitetura 10 |
| 0.6 | `docs/fluxos.md` com casos de uso, estados e sequência | feito | arquitetura 9 |
| 0.7 | `docs/matriz-permissoes.md` | feito | RNF02 |
| 0.8 | `docs/codigos-de-erro.md` | feito | RNF16 |
| 0.9 | `docs/glossario.md` | feito | arquitetura 3.4.4 |
| 0.10 | `docs/adr/` 0001 a 0008 | feito | arquitetura 3.4.4 |
| 0.11 | `.claude/settings.json` e as 6 skills do projeto | feito | arquitetura 3.4.2 |
| 0.12 | Fechar os 9 pontos da seção 13 da arquitetura com o time | feito | arquitetura 13, ADR 0011, ADR 0012 |

---

## Fase 1 — Infraestrutura local

**Objetivo:** `make up` sobe tudo, e `make check` roda sem erro num projeto vazio — com o limite de cobertura de 95% já ligado.

| # | Tarefa | Status | Origem |
|---|---|---|---|
| 1.1 | `docker-compose.yml` com `web`, `api`, `db` e `mailpit`, nas portas 47080/47300/47432/47025/47125 | feito | RNF17, ADR 0008 |
| 1.2 | `.env.example` com portas, credenciais do seed, SMTP e limites | feito | RNF23 |
| 1.3 | `Makefile`: `up`, `down`, `logs`, `migrate`, `seed`, `seed-dev`, `test`, `lint`, `check` | feito | arquitetura 3.1 |
| 1.4 | `api/`: Nest.js, TypeScript estrito, ESLint, Prettier, Dockerfile | feito | arquitetura 2 |
| 1.5 | `web/`: Vite, React, TypeScript estrito, Tailwind, Shadcn, Dockerfile, `nginx.conf` | feito | arquitetura 2 |
| 1.6 | `common/config`: leitura e validação das variáveis de ambiente | feito | arquitetura 3.2 |
| 1.7 | Logger em JSON na saída padrão, com `request_id` por requisição | feito | RNF29 |
| 1.8 | Commitlint + husky na raiz: cabeçalho até 100, escopo obrigatório, histórico no commit | feito | ADR 0010 |
| 1.9 | `api/`: Jest com `test:cov` e limite de 95% nas quatro métricas | feito | ADR 0009 |
| 1.10 | `web/`: Vitest + React Testing Library + user-event + jest-dom + MSW, `src/test/` com setup, render e handlers, `test:cov` com limite de 95% | feito | ADR 0009 |
| 1.11 | `e2e/`: Playwright apontando para o ambiente do `make up` (o seed próprio passou para a 2.9) | feito | ADR 0009 |
| 1.12 | `Makefile`: `test-cov` e `test-e2e`; `make check` roda com cobertura | feito | ADR 0009 |

---

## Fase 2 — Banco

**Objetivo:** o esquema inteiro existe, com as travas e os índices, e o seed cria o primeiro admin.

| # | Tarefa | Status | Origem |
|---|---|---|---|
| 2.1 | `schema.prisma` completo, a partir de `docs/modelagem.md` | feito | modelagem 1, 2 |
| 2.2 | Enums do Postgres | feito | ADR 0005 |
| 2.3 | Migração com `btree_gist` e a restrição de exclusão | feito | ADR 0003 |
| 2.4 | Migração com os índices únicos parciais (convite, transferência, pedido de equipe) | feito | modelagem 4.1 |
| 2.5 | Índices de leitura | feito | RNF12 |
| 2.6 | `seed.ts`: primeiro admin, `BUSINESS_HOURS` e `CATEGORY_RULES` | feito | RF46, RF20 |
| 2.7 | `seed-dev.ts`: usuários, equipes e recursos de exemplo | feito | arquitetura 3.2 |
| 2.8 | `common/prisma`: `PrismaService` e helper de transação | feito | arquitetura 3.2 |
| 2.9 | Seed próprio do E2E, separado do `seed-dev` (pendente da 1.11) | feito | ADR 0009 |

---

## Fase 3 — Acesso

**Objetivo:** dá para entrar no sistema, e o primeiro admin troca a senha.

| # | Tarefa | Status | Origem |
|---|---|---|---|
| 3.1 | `common/errors`: `BusinessRuleError`, catálogo, filtro global | feito | RNF16 |
| 3.2 | `common/time`: UTC ↔ `America/Sao_Paulo` | feito | RNF19 |
| 3.3 | `common/privacy`: máscara de e-mail | feito | RF82, RNF30 |
| 3.4 | `common/auth`: guard de sessão, guard de perfil, `@CurrentUser` | feito | ADR 0006 |
| 3.5 | `common/access`: `isManagerOf`, `canActOnUser`, `canAddParticipant` | feito | RNF02 |
| 3.6 | `common/rate-limit`: throttler com as chaves e os limites por rota | feito | arquitetura 6.1 |
| 3.7 | `modules/auth`: login, logout, sessão atual, troca obrigatória | feito | UC01, RF47 |
| 3.8 | `modules/auth`: esqueci minha senha, redefinir senha | feito | UC24, RF48 |
| 3.9 | `modules/mail` + `modules/invitations`: convidar, reenviar, cancelar, validar, aceitar | feito | UC02, UC03, UC31 |
| 3.10 | `modules/profile`: nome e senha do próprio usuário | feito | UC33 |
| 3.11 | `modules/audit`: gravação (as consultas vêm na fase 7) | feito | RF77 |
| 3.12 | Telas: login, esqueci senha, redefinir, convite, troca obrigatória, perfil | feito | UC01, UC03, UC24, UC33 |
| 3.13 | Correção: o limite de login precisa valer para o mesmo e-mail vindo de IPs diferentes e para vários e-mails do mesmo IP | feito | arquitetura 6.1 |
| 3.14 | Anonimizar cancela os convites que a pessoa enviou e ninguém aceitou | feito | UC34, RF81, BE-11 |
| 3.15 | Definido: há um único administrador, que não pode ser bloqueado, rebaixado nem anonimizado | feito | RF07, BE-11 |

---

## Fase 4 — Pessoas e equipes

| # | Tarefa | Status | Origem |
|---|---|---|---|
| 4.1 | `modules/users`: consultar com filtro, promover, rebaixar | feito | UC27, UC04 |
| 4.2 | `modules/teams`: criar, editar, gerentes, adicionar e remover membro, mover | feito | UC25, UC28, UC06, UC07 |
| 4.3 | `team-transfers`: solicitar, aceitar, recusar, cancelar | feito | UC07, UC08, UC32 |
| 4.4 | `team-manager-requests`: passar, integrar, aceitar, recusar | feito | UC26 |
| 4.5 | Regra "equipe sempre com gerente" e limite de 3 equipes | feito | RF79, RF55, RNF24 |
| 4.6 | Telas: usuários, equipes | feito | UC27, UC25 |

Bloquear, desbloquear e anonimizar entram na fase 6, porque dependem do cancelamento em massa.

---

## Fase 5 — Recursos, configurações e reservas

**Objetivo:** o coração do sistema.

| # | Tarefa | Status | Origem |
|---|---|---|---|
| 5.1 | `modules/resources`: cadastrar, editar, listar, detalhar | feito | UC10, UC13 |
| 5.2 | `modules/settings`: funcionamento, antecedência, limites | feito | UC12 |
| 5.3 | `reservations/rules`: funcionamento, antecedência, duração, capacidade | feito | RF23, RF25 |
| 5.4 | `reservations/locking`: trava de recurso e de pessoa, na ordem fixa | feito | ADR 0003 |
| 5.5 | `reservations/projection`: `RESERVATION_AGENDA_VIEW` | feito | ADR 0004 |
| 5.6 | `reservations/visibility`: "ocupado" ou nome, por perfil | feito | RNF03, RF40 |
| 5.7 | Comando criar reserva, com `command_id` | feito | UC14, RNF07 |
| 5.8 | Comando alterar reserva, com `version` | feito | UC17, RNF08 |
| 5.9 | Comandos aprovar e recusar, com o prazo de 1 hora | feito | UC16, RF73 |
| 5.10 | Comando cancelar | feito | UC18 |
| 5.11 | Participantes: adicionar, remover, sair | feito | UC15, UC19 |
| 5.12 | Consultas: agenda do recurso, minhas reservas, reservas da equipe | feito | UC13, UC20, UC21 |
| 5.13 | `modules/jobs`: cancelamento automático a cada minuto | feito | RF73, RNF27 |
| 5.14 | Testes de integração de concorrência | feito | RNF06, RNF07, RNF08 |
| 5.15 | Calendário próprio em `components/shared/agenda/`: dia, semana, mês, lista no celular, unidades de equipamento | feito | RF22, ADR 0011 |
| 5.16 | Telas: recursos, agenda, criar/alterar reserva, minhas reservas, reservas da equipe | feito | UC13, UC14, UC20, UC21 |
| 5.17 | Definido: o dono ocupa um lugar na capacidade da sala. A edição de recurso já conta assim; falta a 5.3 na criação da reserva | feito | RF32, BE-18 |

---

## Fase 6 — Impacto em reservas

**Objetivo:** uma implementação de "cancelar as afetadas e avisar" servindo às cinco situações.

| # | Tarefa | Status | Origem |
|---|---|---|---|
| 6.1 | `reservation-impact`: prévia e execução, com reconferência na transação | feito | RNF28 |
| 6.2 | Inativar e reativar recurso | feito | UC11, UC30 |
| 6.3 | Edição de recurso que invalida reservas | feito | RF69 |
| 6.4 | Mudança de horário de funcionamento | feito | RF71 |
| 6.5 | Bloquear e desbloquear usuário | feito | UC05, RF08 |
| 6.6 | Anonimizar usuário | feito | UC34, RF81 |
| 6.7 | Reservas na mudança de equipe: pendentes trocam de fila | feito | RF83 |
| 6.8 | Telas com confirmação e lista do impacto | feito | RF69, RF71 |

---

## Fase 7 — Pendências, notificações e auditoria

| # | Tarefa | Status | Origem |
|---|---|---|---|
| 7.1 | `modules/notifications`: criar, listar, contador, marcar como lida | feito | UC22, RF76 |
| 7.2 | `modules/pending`: leitura agregada das três pendências | feito | UC29, RF60 |
| 7.3 | Consulta da auditoria, com filtro por tipo e área | feito | UC23, RF45 |
| 7.4 | Telas: pendências, sininho, timeline, popup de mudança de equipe, auditoria | feito | UC29, UC22, UC09, UC23 |
| 7.5 | Tela de auditoria: mostrar a ação em português, e não o código (`resource_deactivated`) | feito | UC23, RF45, FE-15 |

---

## Fase 8 — Fechamento

| # | Tarefa | Status | Origem |
|---|---|---|---|
| 8.1 | Revisão de responsividade em celular | em revisão | RNF14 |
| 8.2 | Revisão das mensagens de erro contra o catálogo | feito | RNF16 |
| 8.3 | Conferência de desempenho das consultas principais | feito | RNF12 |
| 8.4 | Revisão de privacidade: máscara em tela, log e auditoria | feito | RNF20, RNF30 |
| 8.5 | Contrato da API em `/api/docs` com Scalar (só em desenvolvimento) | feito | arquitetura 3.4.4, ADR 0012 |
| 8.6 | Publicação no Cloudflare Pages | feito (executada pela pessoa responsável) | ADR 0008 |
| 8.7 | `make get-account` (contas de teste do `seed-dev`) e log técnico do limite de requisições excedido | feito | RF46, RNF29, RNF30 |

---

## Redesenho visual (ADR 0015)

**Objetivo:** sistema de design bento grid com sidebar, contraste verificado e telas consistentes, sem criar funcionalidade nova (RNF14, RNF32, RNF33).

| # | Tarefa | Status | Origem |
|---|---|---|---|
| R.1 | Tema em TypeScript, Inter self-hosted, tokens de estado e status de reserva, teste de contraste WCAG AA | feito (PR #21) | ADR 0015, RNF32 |
| R.2 | Componentes Shadcn, `BentoGrid` e `BentoCard`, favicon e vitrine `/componentes` | feito (PR #21) | ADR 0015, RNF14 |
| R.3 | Cartão sem borda, sombra de camada, título como heading, respiro padrão | feito (PR #21) | ADR 0015, RNF33 |
| R.4 | Sidebar fixa e folha no celular; `Page`/`Section` em cartão; `QueryList` e campos sem borda | feito (PR #24 em `develop`) | ADR 0015, RNF14, RNF33 |
| R.5 | Wrappers Shadcn nos painéis feitos à mão (`InfoTip`, `NotificationBell`, `TeamChangeDialog`, `ImpactConfirm`) e troca de `<button>`/`<input>` crus | feito (PR #42 em `develop`) | ADR 0015 |
| R.6 | Telas em bento: Home, recursos e agenda, reservas, pendências, equipes, usuários, notificações, perfil, auditoria, configurações e autenticação | feito, 4 partes em `develop` (#46 a #49) ([card](../tasks/ui/R6-telas-em-bento/card.md)) | ADR 0015, RNF33 |
| R.7 | Toast (`sonner`) quando o npm do ambiente permitir a instalação | feito (#45, entregue na `develop` pelo #44) | ADR 0015 |
| R.8 | Calendário, agenda do recurso e timeline de notificações no bento: cartões, cores de status e respiro padrão | feito (PRs #25 e #26 em `develop`; celular conferido pela pessoa responsável, ver [roadmap da tarefa](../tasks/ui/R8-calendario-agenda-timeline/roadmap.md)) | ADR 0015, RNF14, RNF33 |
| R.9 | Campos de formulário sem borda, sombra leve e cantos quase retos (`Field`, `SelectField`, `Textarea`); entra antes de R.6 | feito (#43; entrega na `develop` pelo #44) | ADR 0017, RNF34 |
| R.10 | Aplicar todos os componentes da vitrine `/componentes` nas telas de administrador, gerente e colaborador; varredura depois de R.6 | feito ([card](../tasks/ui/R10-aplicar-componentes-da-vitrine/card.md)) | ADR 0015, ADR 0017, RNF33, RNF34 |

---

## Fase 9 — Mapas de reserva (ADR 0016)

**Objetivo:** reservar por visualização do espaço: mapa da sala individual, da mesa compartilhada e da sala de reunião, caixa de periféricos e lista de veículos, com o fluxo em passos como no Koalendar. Sem assento nomeado. **Depende** do redesenho R.5, R.9, R.7, R.6 e R.10 (ADRs 0016 e 0017 já aceitas).

| # | Tarefa | Status | Origem |
|---|---|---|---|
| 9.1 | Tipo de espaço e modo de ocupação do recurso ([BE-31](../tasks/recursos/BE-31-modo-ocupacao-espaco/card.md)) | feito | ADR 0016, RF87 |
| 9.2 | Leitura de ocupação do recurso no dia ([BE-32](../tasks/recursos/BE-32-ocupacao-do-dia/card.md)) | feito | ADR 0016, RF86, RNF12 |
| 9.3 | `SpaceMap` em SVG: cabine, mesa e sala de reunião ([FE-18](../tasks/recursos/FE-18-mapa-sala-individual/card.md)) | em revisão | RF86 |
| 9.4 | Mapa da mesa compartilhada ([FE-19](../tasks/recursos/FE-19-mapa-mesa-compartilhada/card.md)) | feito | RF86, RF87 |
| 9.5 | Mapa da sala de reunião ([FE-20](../tasks/recursos/FE-20-mapa-sala-reuniao/card.md)) | feito | RF32, RF86 |
| 9.6 | Caixa de periféricos ([FE-21](../tasks/recursos/FE-21-caixa-perifericos/card.md)) | feito | RF88 |
| 9.7 | Lista de veículos ([FE-22](../tasks/recursos/FE-22-lista-veiculos/card.md)) | feito | RF72, RF89 |
| 9.8 | Fluxo de reserva em passos ([FE-23](../tasks/reservas/FE-23-fluxo-reserva-passos/card.md)) | feito | RF23, RNF33 |
| 9.9 | E2E dos mapas ([FE-24](../tasks/recursos/FE-24-e2e-mapas/card.md)) | feito | ADR 0009 |

---

## Fase 10 — Listas, filtros e ajustes de tela

**Objetivo:** listas paginadas na API, filtros de reservas, calendário também para equipamento e veículo e ajustes visuais pedidos pela pessoa responsável.

| # | Tarefa | Status | Origem |
|---|---|---|---|
| 10.1 | Sininho, ícone de equipamentos e ícone do Sair ([FE-25](../tasks/ui/FE-25-sininho-icones/card.md)) | feito | RNF33 |
| 10.2 | Paginação das listas na API e no front ([BE-33](../tasks/infra/BE-33-paginacao-listas/card.md)) | feito | RNF35 |
| 10.3 | Filtros e paginação de reservas e pendências ([FE-26](../tasks/reservas/FE-26-filtros-reservas/card.md)) | feito | RF90, RNF35 |
| 10.4 | Nova apresentação da aba Equipes ([FE-27](../tasks/equipes/FE-27-tela-equipes/card.md)) | feito | RNF33, RNF35 |
| 10.5 | Equipamento e veículo no calendário ([FE-28](../tasks/reservas/FE-28-calendario-equipamento-veiculo/card.md)) | feito | RF91, ADR 0020 |
| 10.6 | Login com apresentação animada das categorias ([FE-29](../tasks/ui/FE-29-login-animado/card.md)) | feito | RNF36 |

---

## Fora do MVP

Não entram no roadmap: notificação por e-mail, calendários externos, app nativo, check-in, relatórios, cobrança, recriação de reservas na reativação, assento nomeado e reserva de vários itens numa só reserva, exportação de dados pelo usuário, fuso configurável, múltiplas instâncias, balanceador, Redis, filas e WebSocket.
