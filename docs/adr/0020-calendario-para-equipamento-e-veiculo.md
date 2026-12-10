# 0020 — Equipamento e veículo reservados no calendário, como sala e estação

- **Status:** aceita (2026-12-10, pela pessoa responsável)
- **Data:** 2026-12-10
- **Contexto:** pela ADR 0019, sala e estação são reservadas em `/reservas/nova` com o calendário visível, mas veículo e equipamento seguiam num formulário com datas em popover. A pessoa responsável pediu o mesmo padrão para os dois (RF91).
- **Decisão:**
  - Veículo e equipamento usam a mesma moldura de sala e estação: recurso e calendário à esquerda; início e fim e a confirmação à direita.
  - No modo por dia, o próprio calendário escolhe o primeiro e o último dia.
  - O período fica na URL (`data`, `ate`, `inicio`, `fim`, `quantidade`).
  - Substitui, das ADRs 0018 e 0019, o trecho que mantinha veículo e equipamento no formulário. A alteração de uma reserva segue no formulário atual.
- **Alternativas descartadas:**
  - *Só equipamento:* deixaria o veículo como a única categoria fora do padrão.
- **Consequências:**
  - Um só jeito de escolher o período em reservas novas.
  - O calendário passa a ter seleção de intervalo.
