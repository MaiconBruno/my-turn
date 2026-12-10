# FE-20 · Mapa da sala de reunião

- **Feature:** recursos
- **Área:** Front-end
- **Fase:** 9 (Mapas de reserva)
- **Roadmap:** 9.5
- **Origem:** ADR 0016, RF32, RF86, RNF14
- **Depende de:** [FE-18](../../recursos/FE-18-mapa-sala-individual/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

> **2026-12-09:** o desenho da sala em "Nova reserva" (ADR 0019; cadeiras pela capacidade, ocupadas pelo dono e pelos participantes) foi entregue no FE-18. Fica aqui a reação ao `PeoplePicker` na nova reserva.

Slots que aparecem dinamicamente conforme o número de participantes (dono mais participantes ativos), limitados pela capacidade. Reage ao `PeoplePicker` na criação da reserva.

## Fora do escopo

Mudança nas regras de capacidade (RF32).

## Pronto quando

Teste de componente (1, N e capacidade cheia), integração com `PeoplePicker`, e a definição de pronto do CLAUDE.md.

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
