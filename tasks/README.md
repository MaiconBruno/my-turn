# Board de tarefas

Um arquivo por card, separado por área. A ordem e o status oficial das tarefas continuam em
[markdown/roadmap.md](../markdown/roadmap.md); ao mudar o status de um card, atualize os dois.
Os cards citam UC/RF/RNF e não copiam a regra: ela está em [docs/](../docs/).

**Status:** `a fazer` · `em andamento` · `em revisão` (feito em branch, fora de `develop`) · `feito`

## Infraestrutura

| Card | Tarefa | Fase | Status | Depende de |
|---|---|---|---|---|
| [INF-01](infraestrutura/INF-01-ambiente-docker.md) | Ambiente local com Docker Compose | 1 | feito | — |
| [INF-02](infraestrutura/INF-02-makefile.md) | Makefile com os comandos únicos | 1 | feito | INF-01 |
| [INF-03](infraestrutura/INF-03-commitlint-husky.md) | Commitlint e histórico obrigatório | 1 | feito | — |
| [INF-04](infraestrutura/INF-04-e2e-playwright.md) | Playwright em `e2e/` | 1 | feito | INF-01, INF-02 |
| [INF-05](infraestrutura/INF-05-seed-e2e.md) | Seed próprio do E2E | 2 | feito | INF-04, BE-06 |
| [INF-06](infraestrutura/INF-06-publicacao-cloudflare.md) | Publicação no Cloudflare Pages | 8 | a fazer | FE-17, BE-29 |
| [INF-07](infraestrutura/INF-07-entregaveis-teste-pratico.md) | Entregáveis do teste prático | 8 | a fazer | — |

## Back-end

| Card | Tarefa | Fase | Status | Depende de |
|---|---|---|---|---|
| [BE-01](back-end/BE-01-esqueleto-api.md) | Esqueleto da API e Jest | 1 | feito | — |
| [BE-02](back-end/BE-02-config-e-logger.md) | Configuração e log estruturado | 1 | feito | BE-01 |
| [BE-03](back-end/BE-03-schema-prisma.md) | Schema Prisma e enums | 2 | feito | BE-01 |
| [BE-04](back-end/BE-04-travas-e-indices.md) | Migrações de travas e índices | 2 | feito | BE-03 |
| [BE-05](back-end/BE-05-prisma-service.md) | PrismaService e helper de transação | 2 | feito | BE-03 |
| [BE-06](back-end/BE-06-seeds.md) | Seeds inicial e de desenvolvimento | 2 | feito | BE-04 |
| [BE-07](back-end/BE-07-base-comum.md) | Erros, tempo e privacidade | 3 | feito | BE-02 |
| [BE-08](back-end/BE-08-auditoria-gravacao.md) | Gravação da auditoria | 3 | feito | BE-05, BE-07 |
| [BE-09](back-end/BE-09-autorizacao.md) | Sessão, perfil, escopo e limite de requisições | 3 | em revisão | BE-05, BE-07 |
| [BE-10](back-end/BE-10-auth.md) | Autenticação e senhas | 3 | em revisão | BE-08, BE-09, BE-11 |
| [BE-11](back-end/BE-11-email-e-convites.md) | E-mail e convites | 3 | em andamento | BE-08, BE-09 |
| [BE-12](back-end/BE-12-perfil.md) | Perfil do próprio usuário | 3 | em revisão | BE-10 |
| [BE-13](back-end/BE-13-usuarios.md) | Usuários: consulta e níveis | 4 | em andamento | BE-10 |
| [BE-14](back-end/BE-14-equipes.md) | Equipes e membros | 4 | em andamento | BE-13, BE-27 |
| [BE-15](back-end/BE-15-transferencias-e-pedidos.md) | Transferências e passagem de equipe | 4 | em revisão | BE-14 |
| [BE-16](back-end/BE-16-recursos.md) | Cadastro e consulta de recursos | 5 | em revisão | BE-08, BE-09 |
| [BE-17](back-end/BE-17-configuracoes.md) | Configurações do sistema | 5 | feito | BE-08, BE-09 |
| [BE-18](back-end/BE-18-nucleo-de-reservas.md) | Núcleo de reservas: regras, travas, projeção, visibilidade | 5 | em revisão | BE-16, BE-17 |
| [BE-19](back-end/BE-19-criar-reserva.md) | Criar reserva | 5 | em revisão | BE-18, BE-27 |
| [BE-20](back-end/BE-20-alterar-e-cancelar.md) | Alterar e cancelar reserva | 5 | em revisão | BE-19 |
| [BE-21](back-end/BE-21-aprovacao-e-job.md) | Aprovação e cancelamento automático | 5 | em revisão | BE-19 |
| [BE-22](back-end/BE-22-participantes.md) | Participantes de sala coletiva | 5 | em revisão | BE-19 |
| [BE-23](back-end/BE-23-consultas-de-reservas.md) | Consultas de reservas | 5 | em revisão | BE-18, BE-19 |
| [BE-24](back-end/BE-24-testes-de-concorrencia.md) | Testes de integração de concorrência | 5 | em revisão | BE-20, BE-21, BE-22 |
| [BE-25](back-end/BE-25-impacto-em-reservas.md) | Impacto em reservas | 6 | feito | BE-20, BE-21, BE-22 |
| [BE-26](back-end/BE-26-bloqueio-anonimizacao.md) | Bloqueio, anonimização e mudança de equipe | 6 | feito | BE-15, BE-25 |
| [BE-27](back-end/BE-27-notificacoes.md) | Notificações | 7 | em revisão | BE-05, BE-09 |
| [BE-28](back-end/BE-28-pendencias-auditoria-docs.md) | Pendências, consulta de auditoria e contrato da API | 7 | em andamento | BE-15, BE-21, BE-08 |
| [BE-29](back-end/BE-29-revisao-final-api.md) | Revisão final da API | 8 | a fazer | BE-26, BE-28 |
| [BE-30](back-end/BE-30-limite-de-login-por-email.md) | Corrigir o limite de tentativas de login | 3 | em revisão | BE-09 |

## Front-end

| Card | Tarefa | Fase | Status | Depende de |
|---|---|---|---|---|
| [FE-01](front-end/FE-01-esqueleto-web.md) | Esqueleto do front e testes | 1 | feito | — |
| [FE-02](front-end/FE-02-base-da-aplicacao.md) | Base da aplicação: HTTP, erros, layout | 3 | em andamento | FE-01 |
| [FE-03](front-end/FE-03-telas-de-acesso.md) | Telas de login e senha | 3 | em revisão | FE-02, BE-10 |
| [FE-04](front-end/FE-04-telas-convite-perfil.md) | Telas de convite e perfil | 3 | em andamento | FE-02, BE-11, BE-12 |
| [FE-05](front-end/FE-05-tela-usuarios.md) | Tela de usuários | 4 | em andamento | FE-02, BE-13 |
| [FE-06](front-end/FE-06-telas-equipes.md) | Telas de equipes | 4 | em andamento | FE-05, BE-15 |
| [FE-07](front-end/FE-07-tela-recursos.md) | Telas de recursos | 5 | em revisão | FE-02, BE-16 |
| [FE-08](front-end/FE-08-tela-configuracoes.md) | Tela de configurações | 5 | feito | FE-02, BE-17 |
| [FE-09](front-end/FE-09-calendario.md) | Calendário próprio | 5 | em revisão | FE-02 |
| [FE-10](front-end/FE-10-agenda-e-reserva.md) | Agenda do recurso e criar/alterar reserva | 5 | em revisão | FE-07, FE-09, BE-20, BE-22, BE-23 |
| [FE-11](front-end/FE-11-minhas-reservas.md) | Minhas reservas e reservas da equipe | 5 | em revisão | FE-02, BE-20, BE-22, BE-23 |
| [FE-12](front-end/FE-12-telas-de-impacto.md) | Confirmação de impacto | 6 | feito | FE-05, FE-07, FE-08, BE-26 |
| [FE-13](front-end/FE-13-notificacoes.md) | Sininho, timeline e popup | 7 | em revisão | FE-02, BE-27 |
| [FE-14](front-end/FE-14-pendencias.md) | Tela de pendências | 7 | em revisão | FE-02, BE-28 |
| [FE-15](front-end/FE-15-auditoria.md) | Tela de auditoria | 7 | em andamento | FE-02, BE-28 |
| [FE-16](front-end/FE-16-responsividade.md) | Revisão de responsividade | 8 | a fazer | FE-10, FE-11, FE-12, FE-13, FE-14, FE-15 |
| [FE-17](front-end/FE-17-revisao-mensagens-privacidade.md) | Revisão de mensagens e privacidade | 8 | a fazer | FE-16 |
