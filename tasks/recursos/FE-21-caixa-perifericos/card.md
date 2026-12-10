# FE-21 · Caixa de periféricos

- **Feature:** recursos
- **Área:** Front-end
- **Fase:** 9 (Mapas de reserva)
- **Roadmap:** 9.6
- **Origem:** ADR 0016, RF17, RF21, RF27, RF88
- **Depende de:** [R.9](../../ui/R9-campos-padronizados/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Ícone genérico de equipamento (uma caixa com vários periféricos) desenhado como uma caixa de brinquedos, e, ao abrir, a lista dos equipamentos com o total de unidades. As unidades livres aparecem depois de escolhido o período (definido pela pessoa responsável, 2026-12-10). Escolher um item abre o formulário de reserva (quantidade, horário ou dia conforme RF17). Uma reserva por item.

## Fora do escopo

Reserva de vários itens numa só reserva (fora do MVP, ADR 0016).

## Pronto quando

Teste de componente (lista vazia, com itens, sem unidade disponível), E2E de reserva de equipamento, e a definição de pronto do CLAUDE.md.

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
