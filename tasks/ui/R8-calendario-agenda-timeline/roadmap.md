# R.8 · Calendário, agenda do recurso e timeline de notificações — roadmap

- **Status:** em revisão (etapas 1 a 4 feitas; falta só a conferência visual da pessoa responsável)
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap geral:** [markdown/roadmap.md](../../../markdown/roadmap.md), item R.8
- **Card:** [card.md](card.md)
- **PR:** [#25](https://github.com/MaiconBruno/my-turn/pull/25), `refactor/ui-calendario-timeline`, empilhado no #24

## Entregas

- [x] **Etapa 1** (`5b47441`): `StatusBadge`, `dayToDate` e `dateToDay` em `lib/date.ts`, `components/ui/calendar.tsx` (`react-day-picker` 10.0.2)
- [x] **Etapa 2** (`f5f9c28`): `AgendaCalendar`; `ResourceAgendaPage` em cartões bento; `Agenda` com dias por superfície e selo de estado; `AgendaCalendar.test.tsx`
- [x] **Etapa 3** (`ae9d81d`, `f05d250`): `NotificationsPage` com cartão por dia e ponto por aviso; teste do estado do ponto
- [x] Testes da `Agenda` ('Livre' no mês, `aria-current` em hoje) e do `StatusBadge` (textos de `Object.prototype`), após a revisão do #25
- [x] **Etapa 4: vitrine e registro**
  - [x] `StatusBadge` (quatro estados e o desconhecido), `AgendaCalendar` e a timeline em `web/src/routes/componentes.tsx` (`ComponentesPage`), com testes
  - [x] Entrega registrada nos roadmaps de [FE-09](../../reservas/FE-09-calendario/roadmap.md), [FE-10](../../reservas/FE-10-agenda-e-reserva/roadmap.md) e [FE-13](../../notificacoes/FE-13-notificacoes/roadmap.md)
- [x] **pt2: redesenho da agenda** (decisões do responsável): dia de hoje com anel em vez de fundo laranja; cartão de reserva neutro; botão "Hoje" em contorno, sempre visível e desligado quando o período já inclui hoje; semana e dia em grade de horas com reservas sobrepostas lado a lado; mês com 2 chips e "+N mais"; `AgendaCalendar` com mês controlado (foco do teclado preservado)
- [x] **Verificações**
  - [x] `make lint` e `make typecheck` (`api/`, `web/`, `e2e/`)
  - [x] Cobertura do `web`: 99,3% de linhas e 96,7% de ramos, com `--testTimeout=30000` (ver `main.test.tsx` abaixo)
  - [x] `make test-e2e`: 16 de 16, incluindo UC13 e UC22 em desktop e celular. Uma rodada teve 1 timeout de 30 s no UC26 do celular (equipes, fora da agenda); a repetição passou
  - [x] `contrast.test.ts`: pares novos do chip e do dia (`card` com `muted-foreground`, `muted` com `foreground`); o dia de hoje não usa mais `bg-primary/15`
  - [ ] **Conferência visual em celular (RNF14)**: o E2E do celular passa, mas a aparência (semana rolando na horizontal, chips do mês, calendário no cartão) precisa do olhar da pessoa responsável
  - [ ] `make test-cov` da `api/` e a integração precisam do Postgres no ar (`docker compose up -d db`); não rodaram aqui e esta tarefa não toca a `api/`

## Pendências conhecidas

- **Da revisão do #25:** o foco do teclado do `AgendaCalendar` foi resolvido no pt2 (mês controlado). Segue aberto: `components/ui/calendar.tsx` formata o mês e o `data-day` pelo idioma do navegador (arquivo gerado pelo Shadcn: decidir se fica como está ou se o tratamento vai para fora dele).

- **`src/main.test.tsx` estoura o timeout de 5 s** quando o `test:cov` roda a suíte inteira (passa isolado e com `--testTimeout=30000`). Já existia; faz o `make check` falhar de forma intermitente. Corrigir em tarefa própria, com a causa (importar a aplicação inteira sob cobertura), sem baixar limite de cobertura.
- **Achados menores do #24** ainda abertos e fora desta tarefa: testes próprios de `Field`, `SelectField`, `Page`/`Section` e `QueryList`; asserções de classe no `BentoCard`; ordem dos RNF32 e RNF33 na tabela.

## Fluxo do PR

- [ ] Push de `refactor/ui-calendario-timeline` para o #25 receber as etapas 2 e 3 (hoje só existem localmente)
- [ ] Atualizar a linha do #25 em [`markdown/pull-requests.md`](../../../markdown/pull-requests.md) com o que entrou
- [ ] Quando o #24 for mergeado em `develop`, rebasear esta branch em `develop` e retargetar o #25
- [ ] Revisão do #25 pela pessoa responsável
