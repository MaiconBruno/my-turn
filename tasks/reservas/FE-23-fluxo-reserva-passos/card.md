# FE-23 · Fluxo de reserva em passos (referência Koalendar)

- **Feature:** reservas
- **Área:** Front-end
- **Fase:** 9 (Mapas de reserva)
- **Roadmap:** 9.8
- **Origem:** ADR 0016, RF23, RF25, RNF14, RNF33
- **Depende de:** [FE-18](../../recursos/FE-18-mapa-sala-individual/card.md), [FE-19](../../recursos/FE-19-mapa-mesa-compartilhada/card.md), [FE-20](../../recursos/FE-20-mapa-sala-reuniao/card.md), [FE-21](../../recursos/FE-21-caixa-perifericos/card.md), [FE-22](../../recursos/FE-22-lista-veiculos/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Reorganizar `NewReservationForm` e `PeriodFields` em passos curtos, como no Koalendar: escolher o recurso (mapa, caixa ou lista), escolher data e horário em calendário, confirmar. Só UX: as regras e a chamada à API são as de hoje.

Para sala e estação, a ordem "data e horário, depois o mapa, depois reservar" está em `/reservas/nova` (FE-18, ADR 0018 e 0019). Aqui fica o mesmo padrão para veículo e equipamento.

Pedido da pessoa responsável (2026-12-09): o fluxo começa por cartões de categoria; ao clicar, lista os recursos dela; os passos aparecem do início ao fim. Mudança de 2026-12-10 (ADR 0019): os passos ficam só em "Nova reserva"; o catálogo e a tela do recurso não têm passos. Os mapas de equipamento e veículo (FE-21, FE-22) continuam à parte.

## Fora do escopo

Regra nova, recusa nova, passo que a API não valide.

## Pronto quando

Teste de componente por passo, E2E de UC14 em desktop e celular, e a definição de pronto do CLAUDE.md.

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
