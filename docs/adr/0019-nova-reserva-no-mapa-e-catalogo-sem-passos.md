# 0019 — Reserva no mapa em "Nova reserva"; a tela do recurso só tem a agenda

- **Status:** aceita (2026-12-10, pela pessoa responsável)
- **Data:** 2026-12-10
- **Contexto:** pela ADR 0018, sala e estação se reservam no mapa da tela do recurso, mas `/reservas/nova` ainda levava ao formulário antigo, sem o mapa. Os passos da reserva (FE-23) também apareciam no catálogo e em quem só queria ver a agenda.
- **Decisão:**
  - A reserva de sala e estação acontece em `/reservas/nova`: passos no topo, recurso, data, horário e mapa, sem a agenda. O período fica na URL (`data`, `inicio`, `fim`).
  - `/recursos/$id` mostra só a agenda, com o botão de voltar: sem passos, sem mapa e sem botão de reservar. `/recursos` também não tem passos.
  - Veículo e equipamento seguem no formulário de `/reservas/nova`.
  - Esta ADR substitui, da 0018, o lugar da reserva no mapa (a tela do recurso) e a consequência sobre quem usa `/reservas/nova`. A ordem "período, depois mapa" e o resto seguem valendo.
- **Alternativas descartadas:**
  - *Levar "Nova reserva" à tela do recurso:* a pessoa sai do fluxo de reserva e vê a agenda junto.
- **Consequências:**
  - Quem consulta a agenda de um recurso reserva por "Reservas" → "Nova reserva".
  - O formulário de `/reservas/nova` não tem mais participantes, que só existem em sala e ficam no mapa.
  - Conta bloqueada não vê o mapa de ocupação; consulta só a agenda do recurso (confirmado pela pessoa responsável, 2026-12-10).
