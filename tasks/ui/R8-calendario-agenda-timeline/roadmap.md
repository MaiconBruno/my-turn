# R.8 · Calendário, agenda do recurso e timeline de notificações — roadmap

- **Status:** em andamento (etapas 1 a 3 feitas)
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap geral:** [markdown/roadmap.md](../../../markdown/roadmap.md), item R.8
- **Card:** [card.md](card.md)
- **PR:** [#25](https://github.com/MaiconBruno/my-turn/pull/25), `refactor/ui-calendario-timeline`, empilhado no #24

## Entregas

- [x] **Etapa 1** (`5b47441`): `StatusBadge`, `dayToDate` e `dateToDay` em `lib/date.ts`, `components/ui/calendar.tsx` (`react-day-picker` 10.0.2)
- [x] **Etapa 2** (`f5f9c28`): `AgendaCalendar`; `ResourceAgendaPage` em cartões bento; `Agenda` com dias por superfície e selo de estado; `AgendaCalendar.test.tsx`
- [x] **Etapa 3** (`ae9d81d`, `f05d250`): `NotificationsPage` com cartão por dia e ponto por aviso; teste do estado do ponto
- [x] Testes da `Agenda` ('Livre' no mês, `aria-current` em hoje) e do `StatusBadge` (textos de `Object.prototype`), após a revisão do #25
- [ ] **Etapa 4: vitrine e registro**
  - [ ] Mostrar `StatusBadge` (os quatro estados e o desconhecido), `AgendaCalendar` e a timeline em `web/src/routes/componentes.tsx`, com teste da vitrine
  - [ ] Registrar a entrega nos roadmaps de [FE-09](../../reservas/FE-09-calendario/roadmap.md), [FE-10](../../reservas/FE-10-agenda-e-reserva/roadmap.md) e [FE-13](../../notificacoes/FE-13-notificacoes/roadmap.md)
- [ ] **Verificações que ainda não rodaram** (a suíte do `web` passou, o restante não foi executado):
  - [ ] `make check` completo (lint, tipos e testes de `api/`, `web/` e `e2e/`, mais a integração)
  - [ ] `make test-e2e`: conferir os testes de agenda (UC13) e de notificações (UC22), porque o botão do dia virou `Button` e o estado da reserva saiu do nome do link
  - [ ] `contrast.test.ts`: incluir os pares novos (texto sobre `bg-primary/15` do dia de hoje, selo de estado sobre o cartão) conforme RNF32
  - [ ] Conferência visual em largura de celular (RNF14): agenda no mês, calendário dentro do cartão e timeline

## Pendências conhecidas

- **Da revisão do #25, para o pt2:** o `AgendaCalendar` remonta quando o mês muda por fora e o foco do teclado se perde (usar `month` e `onMonthChange` controlados); `components/ui/calendar.tsx` formata o mês e o `data-day` pelo idioma do navegador (arquivo gerado pelo Shadcn: decidir se fica como está ou se o tratamento vai para fora dele).

- **`src/main.test.tsx` estoura o timeout de 5 s** quando o `test:cov` roda a suíte inteira (passa isolado e com `--testTimeout=30000`). Já existia; faz o `make check` falhar de forma intermitente. Corrigir em tarefa própria, com a causa (importar a aplicação inteira sob cobertura), sem baixar limite de cobertura.
- **Achados menores do #24** ainda abertos e fora desta tarefa: testes próprios de `Field`, `SelectField`, `Page`/`Section` e `QueryList`; asserções de classe no `BentoCard`; ordem dos RNF32 e RNF33 na tabela.

## Fluxo do PR

- [ ] Push de `refactor/ui-calendario-timeline` para o #25 receber as etapas 2 e 3 (hoje só existem localmente)
- [ ] Atualizar a linha do #25 em [`markdown/pull-requests.md`](../../../markdown/pull-requests.md) com o que entrou
- [ ] Quando o #24 for mergeado em `develop`, rebasear esta branch em `develop` e retargetar o #25
- [ ] Revisão do #25 pela pessoa responsável
