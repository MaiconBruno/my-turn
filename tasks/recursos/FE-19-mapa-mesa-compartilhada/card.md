# FE-19 · Mapa da mesa compartilhada

- **Feature:** recursos
- **Área:** Front-end
- **Fase:** 9 (Mapas de reserva)
- **Roadmap:** 9.4
- **Origem:** ADR 0016, RF86, RF87, RNF14
- **Depende de:** [FE-18](../../recursos/FE-18-mapa-sala-individual/card.md), [BE-31](../../recursos/BE-31-modo-ocupacao-espaco/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

> **2026-12-09:** o desenho da mesa (lugares A1…An, ocupados e livres) foi entregue no FE-18. Fica aqui o resto abaixo.

Mesa comprida com os lugares (A1…An): ocupados em cinza com quem reservou (conforme visibilidade), livres como cadeira vazia, limite igual ao total de lugares. O lugar não é clicável: a reserva sai pelo botão do período (ADR 0018, que substituiu o clique da ADR 0016).

Também: **criar** a mesa compartilhada pela tela de recursos (o formulário só edita a que já existe) e mostrar os lugares livres na agenda do recurso (`units` em `ResourceAgendaPage`, hoje só para equipamento).

## Fora do escopo

Escolha de assento nomeado.

## Pronto quando

Teste de componente com 0, alguns e todos os lugares ocupados, E2E do UC14 numa mesa compartilhada, e a definição de pronto do CLAUDE.md.

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
