# Board de tarefas

Uma pasta por feature, e dentro dela uma pasta por tarefa com dois arquivos:

- `card.md`: o que e por que (origem UC/RF/RNF, dependências, critério de pronto). Muda pouco.
- `roadmap.md`: status e entregas da tarefa. Muda a cada entrega.

```
tasks/<feature>/<CARD>-<nome>/card.md
tasks/<feature>/<CARD>-<nome>/roadmap.md
```

O roadmap por fase, que é o que falta no projeto, continua em [markdown/roadmap.md](../markdown/roadmap.md). Ao mudar o status de uma tarefa, atualize o `roadmap.md` dela e a linha correspondente no roadmap por fase. A regra completa está no [CLAUDE.md](../CLAUDE.md).

**Status:** `a fazer` · `em andamento` · `em revisão` (feito em branch, fora de `develop`) · `feito`

## Infraestrutura (`infra`)

> A INF-06 é executada pela pessoa responsável; a IA só a lista como pendência.

| Card | Tarefa | Fase | Status | Depende de |
|---|---|---|---|---|
| [BE-01](infra/BE-01-esqueleto-api/roadmap.md) | Esqueleto da API e Jest | 1 | feito | — |
| [BE-02](infra/BE-02-config-e-logger/roadmap.md) | Configuração e log estruturado | 1 | feito | BE-01 |
| [BE-03](infra/BE-03-schema-prisma/roadmap.md) | Schema Prisma e enums | 2 | feito | BE-01 |
| [BE-05](infra/BE-05-prisma-service/roadmap.md) | PrismaService e helper de transação | 2 | feito | BE-03 |
| [BE-06](infra/BE-06-seeds/roadmap.md) | Seeds inicial e de desenvolvimento | 2 | feito | BE-04 |
| [BE-07](infra/BE-07-base-comum/roadmap.md) | Erros, tempo e privacidade | 3 | feito | BE-02 |
| [BE-29](infra/BE-29-revisao-final-api/roadmap.md) | Revisão final da API | 8 | feito | BE-26, BE-28 |
| [FE-01](infra/FE-01-esqueleto-web/roadmap.md) | Esqueleto do front e testes | 1 | feito | — |
| [INF-01](infra/INF-01-ambiente-docker/roadmap.md) | Ambiente local com Docker Compose | 1 | feito | — |
| [INF-02](infra/INF-02-makefile/roadmap.md) | Makefile com os comandos únicos | 1 | feito | INF-01 |
| [INF-03](infra/INF-03-commitlint-husky/roadmap.md) | Commitlint e histórico obrigatório | 1 | feito | — |
| [INF-04](infra/INF-04-e2e-playwright/roadmap.md) | Playwright em `e2e/` | 1 | feito | INF-01, INF-02 |
| [INF-05](infra/INF-05-seed-e2e/roadmap.md) | Seed próprio do E2E | 2 | feito | INF-04, BE-06 |
| [INF-06](infra/INF-06-publicacao-cloudflare/roadmap.md) | Publicação no Cloudflare Pages | 8 | feito | FE-17, BE-29 |
| [BE-33](infra/BE-33-paginacao-listas/roadmap.md) | Paginação das listas na API e no front | 10 | feito | — |

## Interface (design) (`ui`)

| Card | Tarefa | Fase | Status | Depende de |
|---|---|---|---|---|
| [FE-02](ui/FE-02-base-da-aplicacao/roadmap.md) | Base da aplicação: HTTP, erros, layout | 3 | feito | FE-01 |
| [FE-16](ui/FE-16-responsividade/roadmap.md) | Revisão de responsividade | 8 | feito | FE-10, FE-11, FE-12, FE-13, FE-14, FE-15, R.6, R.10 |
| [FE-17](ui/FE-17-revisao-mensagens-privacidade/roadmap.md) | Revisão de mensagens e privacidade | 8 | feito | FE-16, R.6, R.10 |
| [R.8](ui/R8-calendario-agenda-timeline/roadmap.md) | Calendário, agenda do recurso e timeline de notificações no bento | redesenho | feito | R.4 (PR #24) |
| [R.5](ui/R5-wrappers-shadcn/roadmap.md) | Wrappers Shadcn nos painéis feitos à mão | redesenho | feito | R.4 |
| [R.9](ui/R9-campos-padronizados/roadmap.md) | Campos de formulário padronizados (sem borda) | redesenho | feito | R.5 |
| [R.7](ui/R7-toast-sonner/roadmap.md) | Toast de sucesso e erro com sonner | redesenho | feito | R.5 |
| [R.6](ui/R6-telas-em-bento/roadmap.md) | Telas em bento | redesenho | feito | R.5, R.9, R.7 |
| [R.10](ui/R10-aplicar-componentes-da-vitrine/roadmap.md) | Aplicar os componentes da vitrine em todos os fluxos | redesenho | feito | R.5, R.9, R.7, R.6 |
| [FE-25](ui/FE-25-sininho-icones/roadmap.md) | Sininho, ícone de equipamentos e ícone do Sair | 10 | feito | — |
| [FE-29](ui/FE-29-login-animado/roadmap.md) | Login com apresentação animada das categorias | 10 | feito | — |

## Acesso e autenticação (`acesso`)

| Card | Tarefa | Fase | Status | Depende de |
|---|---|---|---|---|
| [BE-09](acesso/BE-09-autorizacao/roadmap.md) | Sessão, perfil, escopo e limite de requisições | 3 | feito | BE-05, BE-07 |
| [BE-10](acesso/BE-10-auth/roadmap.md) | Autenticação e senhas | 3 | feito | BE-08, BE-09, BE-11 |
| [BE-11](acesso/BE-11-email-e-convites/roadmap.md) | E-mail e convites | 3 | feito | BE-08, BE-09 |
| [BE-30](acesso/BE-30-limite-de-login-por-email/roadmap.md) | Corrigir o limite de tentativas de login | 3 | feito | BE-09 |
| [FE-03](acesso/FE-03-telas-de-acesso/roadmap.md) | Telas de login e senha | 3 | feito | FE-02, BE-10 |
| [FE-04](acesso/FE-04-telas-convite-perfil/roadmap.md) | Telas de convite e perfil | 3 | feito | FE-02, BE-11, BE-12 |

## Usuários e perfil (`usuarios`)

| Card | Tarefa | Fase | Status | Depende de |
|---|---|---|---|---|
| [BE-12](usuarios/BE-12-perfil/roadmap.md) | Perfil do próprio usuário | 3 | feito | BE-10 |
| [BE-13](usuarios/BE-13-usuarios/roadmap.md) | Usuários: consulta e níveis | 4 | feito | BE-10 |
| [BE-26](usuarios/BE-26-bloqueio-anonimizacao/roadmap.md) | Bloqueio, anonimização e mudança de equipe | 6 | feito | BE-15, BE-25 |
| [FE-05](usuarios/FE-05-tela-usuarios/roadmap.md) | Tela de usuários | 4 | feito | FE-02, BE-13 |

## Equipes (`equipes`)

| Card | Tarefa | Fase | Status | Depende de |
|---|---|---|---|---|
| [BE-14](equipes/BE-14-equipes/roadmap.md) | Equipes e membros | 4 | feito | BE-13, BE-27 |
| [BE-15](equipes/BE-15-transferencias-e-pedidos/roadmap.md) | Transferências e passagem de equipe | 4 | feito | BE-14 |
| [FE-06](equipes/FE-06-telas-equipes/roadmap.md) | Telas de equipes | 4 | feito | FE-05, BE-15 |
| [FE-27](equipes/FE-27-tela-equipes/roadmap.md) | Nova apresentação da aba Equipes | 10 | feito | — |

## Recursos (`recursos`)

| Card | Tarefa | Fase | Status | Depende de |
|---|---|---|---|---|
| [BE-16](recursos/BE-16-recursos/roadmap.md) | Cadastro e consulta de recursos | 5 | feito | BE-08, BE-09 |
| [FE-07](recursos/FE-07-tela-recursos/roadmap.md) | Telas de recursos | 5 | feito | FE-02, BE-16 |
| [BE-31](recursos/BE-31-modo-ocupacao-espaco/roadmap.md) | Tipo de espaço e modo de ocupação do recurso | 9 | feito | — |
| [BE-32](recursos/BE-32-ocupacao-do-dia/roadmap.md) | Leitura de ocupação do recurso no dia | 9 | feito | BE-31 |
| [FE-18](recursos/FE-18-mapa-sala-individual/roadmap.md) | Mapa do espaço (`SpaceMap`) em SVG: cabine, mesa e sala de reunião | 9 | em revisão | BE-32, R.6 |
| [FE-19](recursos/FE-19-mapa-mesa-compartilhada/roadmap.md) | Mapa da mesa compartilhada | 9 | feito | FE-18, BE-31 |
| [FE-20](recursos/FE-20-mapa-sala-reuniao/roadmap.md) | Mapa da sala de reunião | 9 | feito | FE-18 |
| [FE-21](recursos/FE-21-caixa-perifericos/roadmap.md) | Caixa de periféricos | 9 | feito | R.9 |
| [FE-22](recursos/FE-22-lista-veiculos/roadmap.md) | Lista de veículos | 9 | feito | R.9 |
| [FE-24](recursos/FE-24-e2e-mapas/roadmap.md) | E2E dos mapas e listas de reserva | 9 | feito | FE-18, FE-19, FE-20, FE-21, FE-22, FE-23 |

## Reservas e pendências (`reservas`)

| Card | Tarefa | Fase | Status | Depende de |
|---|---|---|---|---|
| [BE-04](reservas/BE-04-travas-e-indices/roadmap.md) | Migrações de travas e índices | 2 | feito | BE-03 |
| [BE-18](reservas/BE-18-nucleo-de-reservas/roadmap.md) | Núcleo de reservas: regras, travas, projeção, visibilidade | 5 | feito | BE-16, BE-17 |
| [BE-19](reservas/BE-19-criar-reserva/roadmap.md) | Criar reserva | 5 | feito | BE-18, BE-27 |
| [BE-20](reservas/BE-20-alterar-e-cancelar/roadmap.md) | Alterar e cancelar reserva | 5 | feito | BE-19 |
| [BE-21](reservas/BE-21-aprovacao-e-job/roadmap.md) | Aprovação e cancelamento automático | 5 | feito | BE-19 |
| [BE-22](reservas/BE-22-participantes/roadmap.md) | Participantes de sala coletiva | 5 | feito | BE-19 |
| [BE-23](reservas/BE-23-consultas-de-reservas/roadmap.md) | Consultas de reservas | 5 | feito | BE-18, BE-19 |
| [BE-24](reservas/BE-24-testes-de-concorrencia/roadmap.md) | Testes de integração de concorrência | 5 | feito | BE-20, BE-21, BE-22 |
| [BE-25](reservas/BE-25-impacto-em-reservas/roadmap.md) | Impacto em reservas | 6 | feito | BE-20, BE-21, BE-22 |
| [BE-28](reservas/BE-28-pendencias-auditoria-docs/roadmap.md) | Pendências, consulta de auditoria e contrato da API | 7 | feito | BE-15, BE-21, BE-08 |
| [FE-09](reservas/FE-09-calendario/roadmap.md) | Calendário próprio | 5 | feito | FE-02 |
| [FE-10](reservas/FE-10-agenda-e-reserva/roadmap.md) | Agenda do recurso e criar/alterar reserva | 5 | feito | FE-07, FE-09, BE-20, BE-22, BE-23 |
| [FE-11](reservas/FE-11-minhas-reservas/roadmap.md) | Minhas reservas e reservas da equipe | 5 | feito | FE-02, BE-20, BE-22, BE-23 |
| [FE-12](reservas/FE-12-telas-de-impacto/roadmap.md) | Confirmação de impacto | 6 | feito | FE-05, FE-07, FE-08, BE-26 |
| [FE-14](reservas/FE-14-pendencias/roadmap.md) | Tela de pendências | 7 | feito | FE-02, BE-28 |
| [FE-23](reservas/FE-23-fluxo-reserva-passos/roadmap.md) | Fluxo de reserva em passos (referência Koalendar) | 9 | feito | FE-18, FE-19, FE-20, FE-21, FE-22 |
| [FE-26](reservas/FE-26-filtros-reservas/roadmap.md) | Filtros e paginação de reservas e pendências | 10 | feito | — |
| [FE-28](reservas/FE-28-calendario-equipamento-veiculo/roadmap.md) | Equipamento e veículo no calendário | 10 | feito | — |

## Configurações (`configuracoes`)

| Card | Tarefa | Fase | Status | Depende de |
|---|---|---|---|---|
| [BE-17](configuracoes/BE-17-configuracoes/roadmap.md) | Configurações do sistema | 5 | feito | BE-08, BE-09 |
| [FE-08](configuracoes/FE-08-tela-configuracoes/roadmap.md) | Tela de configurações | 5 | feito | FE-02, BE-17 |

## Notificações (`notificacoes`)

| Card | Tarefa | Fase | Status | Depende de |
|---|---|---|---|---|
| [BE-27](notificacoes/BE-27-notificacoes/roadmap.md) | Notificações | 7 | feito | BE-05, BE-09 |
| [FE-13](notificacoes/FE-13-notificacoes/roadmap.md) | Sininho, timeline e popup | 7 | feito | FE-02, BE-27 |

## Auditoria (`auditoria`)

| Card | Tarefa | Fase | Status | Depende de |
|---|---|---|---|---|
| [BE-08](auditoria/BE-08-auditoria-gravacao/roadmap.md) | Gravação da auditoria | 3 | feito | BE-05, BE-07 |
| [FE-15](auditoria/FE-15-auditoria/roadmap.md) | Tela de auditoria | 7 | feito | FE-02, BE-28 |
