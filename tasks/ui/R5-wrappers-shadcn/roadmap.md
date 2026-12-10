# R.5 · Wrappers Shadcn nos painéis feitos à mão — roadmap

- **Status:** feito (PR #42 em `develop`)
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap geral:** [markdown/roadmap.md](../../../markdown/roadmap.md), item R.5
- **Card:** [card.md](card.md)

## Entregas

- [x] Wrappers dos quatro painéis: `InfoTip` (Tooltip + Button), `NotificationBell` (Popover), `TeamChangeDialog` (AlertDialog), `ImpactConfirm` (sem borda, sombra de cartão)
- [x] Troca dos `<button>`/`<input>` crus: `PeoplePicker`, `NotificationItem`, `NotificationBell` e o checkbox do horário de funcionamento (`ui/checkbox` via CLI do Shadcn). Resta o `<select>` nativo do `SelectField`, que a ADR 0015 mantém (campos são do R.9)
- [x] Sem teste novo: o comportamento não mudou, e os testes existentes (InfoTip, sininho, mudança de equipe, impacto, horário) cobrem os wrappers; a vitrine `/componentes` não precisou mudar. Os 219 testes seguem verdes; `ResizeObserver` simulado em `src/test/setup.ts` para o checkbox
- [x] `make`-equivalente no `web/`: lint, vitest com cobertura (99,3% linhas, 96,7% ramos)

## Pendências conhecidas

- Revisão do #42 (subagente): `ui/checkbox` mantém a borda gerada; o contraste dos campos fica para o R.9. O `TooltipContent` do wrapper traz uma seta que o `InfoTip` antigo não tinha (aceito).

- O erro de tipo antigo em `errors.test.ts` foi corrigido depois, quando travou o build da imagem (ver `markdown/history.md`).
- `make check` completo (api e integração) não rodou: esta tarefa só toca `web/`.
