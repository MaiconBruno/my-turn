# R.5 · Wrappers Shadcn nos painéis feitos à mão

- **Feature:** ui
- **Área:** Front-end
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap:** R.5
- **Origem:** ADR 0015, RNF14, RNF33
- **Depende de:** R.4
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Trocar os painéis montados à mão (`InfoTip`, `NotificationBell`, `TeamChangeDialog`, `ImpactConfirm`) por wrappers dos componentes Shadcn (Popover, Sheet, Dialog, AlertDialog) e os `<button>`/`<input>` crus por `Button`/`Field`. Só aparência e semântica: **nenhuma funcionalidade nova**, nenhuma regra alterada. `components/ui/` não é editado à mão (ADR 0015).

## Fora do escopo

Regras de negócio, textos de erro (vêm do catálogo) e o estilo dos campos (card R.9).

## Pronto quando

Teste de componente de cada wrapper trocado, foco preso e `Esc` nos diálogos, E2E dos UCs afetados (UC09, UC22) sem regressão, contraste dos pares novos (RNF32).

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
