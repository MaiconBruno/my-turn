# 0011 — Agenda de reservas com calendário próprio, feito com componentes Shadcn

- **Status:** aceita
- **Data:** 2026-12-08
- **Fecha:** ponto 1 da seção 13 de `docs/arquitetura.md`

## Contexto

A agenda de cada recurso (RF22, UC13) e as telas de criar e alterar reserva (UC14, UC17) precisam de uma visão de calendário. Ela tem exigências que um calendário de eventos genérico não cobre bem:

- **visibilidade por perfil:** o colaborador vê "ocupado", e não o nome de quem reservou (RNF03, RF40);
- **status:** `pending` já ocupa o horário e precisa aparecer diferente de `confirmed`;
- **equipamento por quantidade:** o que importa é quantas unidades sobram no período, não um bloco por reserva (RF27);
- **veículo por dia** e sala ou estação por intervalo, com horário de funcionamento (RF72);
- **celular** como tela de primeira classe (RNF14) e textos em português (RNF15);
- **testes** com React Testing Library e cobertura de 95% (ADR 0009).

## Decisão

Calendário **próprio**, montado com componentes do Shadcn/ui e `date-fns` (com `America/Sao_Paulo`, via `lib/date.ts`):

- visões de **dia** e **semana** em grade de horários para sala, estação e equipamento; **mês** em grade de dias para veículo;
- em tela pequena a grade vira **lista do dia**, com navegação entre dias;
- equipamento mostra **unidades livres por faixa de horário**, não um bloco por reserva;
- o seletor de data usa o `Calendar` do próprio Shadcn;
- o componente fica em `web/src/components/shared/agenda/`, recebe as faixas já calculadas pela API e **não decide** visibilidade nem permissão.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **FullCalendar** (versão gratuita) | Tema próprio que briga com o Shadcn e o Tailwind; responsividade fraca em celular; a visão por recurso é paga; unidades de equipamento não cabem no modelo de evento. |
| **react-big-calendar** | Manutenção lenta, CSS próprio difícil de alinhar ao Shadcn, mesmo problema de equipamento. |
| **Lista sem grade** | Resolve o celular, mas a agenda do recurso é justamente para enxergar os horários livres (RF22). |

## Consequências

- Mais código na fase 5 (tarefa 5.15 do roadmap): o calendário vira uma entrega própria, com testes de componente de cada visão.
- Controle total de acessibilidade, tema e textos.
- A grade depende só do que a API devolve (`RESERVATION_AGENDA_VIEW`), o que mantém a regra no back-end.
- **Revisita isso:** se surgir arrastar-e-soltar para alterar reserva, reavaliar uma biblioteca.
