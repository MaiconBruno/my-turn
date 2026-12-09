# R.5 · Wrappers Shadcn nos painéis feitos à mão — roadmap

- **Status:** em revisão (branch `refactor/ui-r5-wrappers-shadcn`)
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap geral:** [markdown/roadmap.md](../../../markdown/roadmap.md), item R.5
- **Card:** [card.md](card.md)

## Entregas

- [x] Wrappers dos quatro painéis: `InfoTip` (Tooltip + Button), `NotificationBell` (Popover), `TeamChangeDialog` (AlertDialog), `ImpactConfirm` (sem borda, sombra de cartão)
- [x] Troca dos `<button>`/`<input>` crus: `PeoplePicker`, `NotificationItem`, `NotificationBell` e o checkbox do horário de funcionamento (`ui/checkbox` via CLI do Shadcn). Resta o `<select>` nativo do `SelectField`, que a ADR 0015 mantém (campos são do R.9)
- [x] Testes existentes seguem verdes (219); `ResizeObserver` simulado em `src/test/setup.ts` para o checkbox
- [x] `make`-equivalente no `web/`: lint, vitest com cobertura (99,3% linhas, 96,7% ramos)

## Pendências conhecidas

- `src/lib/errors.test.ts(29,42)` tem erro de tipo que já existia antes desta tarefa; fica para tarefa própria.
- `make check` completo (api e integração) não rodou: esta tarefa só toca `web/`.
