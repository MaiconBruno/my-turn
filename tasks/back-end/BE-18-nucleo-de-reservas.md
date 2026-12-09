# BE-18 · Núcleo de reservas: regras, travas, projeção, visibilidade

- **Status:** em revisão
- **Área:** Back-end
- **Fase:** 5
- **Roadmap:** 5.3, 5.4, 5.5, 5.6
- **Origem:** RF23, RF25–RF27, RF32, RF40, RF72, RNF03, RNF09, RNF21, ADR 0003, ADR 0004
- **Depende de:** [BE-16](../back-end/BE-16-recursos.md), [BE-17](../back-end/BE-17-configuracoes.md)

> Na `feat/colaborador`.

## Entregas

- [x] Definido (roadmap 5.17): o dono ocupa um lugar na capacidade; `rules/` deve contar `1 + participantes` (RF32)
- [x] `rules/`: funcionamento, antecedência, duração e capacidade
- [x] `locking/`: recursos antes de pessoas, ordenados por id
- [x] `projection/`: `RESERVATION_AGENDA_VIEW`
- [x] `visibility/`: "ocupado" ou nome conforme o perfil

## Pronto quando

Testes de cada regra e de cada recusa, citando o UC/RF/RNF.

E a definição de pronto do [CLAUDE.md](../../CLAUDE.md).
