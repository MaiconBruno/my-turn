# BE-31 · Tipo de espaço e modo de ocupação do recurso

- **Feature:** recursos
- **Área:** Back-end
- **Fase:** 9 (Mapas de reserva)
- **Roadmap:** 9.1
- **Origem:** ADR 0016, RF16, RF27, RF28, RF32, RF86, RF87
- **Depende de:** —
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Dar ao recurso o tipo de espaço (`single`, `shared_table`, `meeting`) e o modo de ocupação (`exclusive`, `shared_seats`). Na mesa compartilhada, `capacity` é o total de lugares e a reserva soma ocupações como o equipamento (RF27), fora da restrição de exclusão. Migração com skill `migracao-prisma`; comando com `comando-de-reserva`; teste de concorrência com `teste-de-concorrencia`. Atualiza `modelagem.md` 2.6 e 4.2.

## Fora do escopo

Assento nomeado (descartado no ADR 0016) e reserva multi-item.

## Pronto quando

Migração com SQL manual conferido; teste unitário de cada regra e recusa; teste de integração com pedidos simultâneos até o limite de lugares; erros só do catálogo; `docs/` revisados.

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
