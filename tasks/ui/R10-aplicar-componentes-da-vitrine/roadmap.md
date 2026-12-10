# R.10 · Aplicar os componentes da vitrine em todos os fluxos — roadmap

- **Status:** feito
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap geral:** [markdown/roadmap.md](../../../markdown/roadmap.md), item R.10
- **Card:** [card.md](card.md)

## Entregas

- [x] **Inventário** (busca de marcação feita à mão em `web/src`, fora de `components/ui/`, testes e vitrine): restavam três mensagens de erro montadas à mão (`LoginForm`, `ChangePasswordForm`, `BusinessHoursForm`) e o texto de estado de reserva nas listas e no detalhe. Todo `<button>`, `<input>`, `<textarea>` e `<table>` cru já tinha sido trocado em R.5, R.9 e R.6
- [x] **Erros:** novo `AlertText` em `shared/ErrorAlert.tsx` (o `ErrorAlert` o usa); as três mensagens à mão passam por ele. Vale para os perfis: sem sessão (login), todos (troca de senha) e administrador (horários)
- [x] **Estado da reserva:** `ReservationSummary` (usado na Home, em Reservas, na equipe e no detalhe) mostra `StatusBadge` no lugar do texto; `STATUS_LABELS` saiu, por não ter mais uso
- [x] **Correção encontrada na varredura:** `StatusBadge` só conhecia `cancelled`, e a API escreve `canceled`; uma reserva cancelada apareceria como "Status desconhecido". Agora aceita as duas grafias, com teste
- [x] **Decisão da pessoa responsável:** o selo pendente passa a dizer "Aguardando aprovação" em todo o sistema (antes, "Pendente" na agenda). Agenda, vitrine e testes ajustados
- [x] Testes ajustados (`ReservationsPage`, `StatusBadge`, vitrine); 242 testes verdes, cobertura do `web` em 99,3% de linhas
- [x] *(substituído em 2026-12-10: o `DateField` saiu; todas as datas usam o calendário sempre visível)* **Seletor de data da reserva** (pedido da pessoa responsável): novo `DateField` (botão com o dia por extenso que abre o `AgendaCalendar` num popover; valor segue `AAAA-MM-DD`, sem fuso, RNF19) no lugar do `<input type="date">`, na nova reserva e na alteração (`PeriodFields` com `Controller`); `AgendaCalendar` aceita data vazia; `DateField.test.tsx`, testes de reserva ajustados e E2E com o helper `pickDate`
- [x] **Perfis:** o E2E dos três perfis passa em desktop e celular, e as telas do administrador foram vistas em 320 px

## Exceções justificadas

- `<select>` do `SelectField` e `<textarea>` do `Textarea`: são os próprios componentes compartilhados (ADR 0015 mantém o `<select>` nativo).
- `<details>` dos detalhes da auditoria e `<h3>` de subtítulo dos cartões de equipe: a vitrine não tem componente para eles.
- `<input type="time">` de início e fim (e o `type="time"` dos horários de funcionamento): continuam nativos, dentro do `Field`; a vitrine não tem seletor de hora.
