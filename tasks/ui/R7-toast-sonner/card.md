# R.7 · Toast de sucesso e erro com sonner

- **Feature:** ui
- **Área:** Front-end
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap:** R.7
- **Origem:** ADR 0015, RNF16
- **Depende de:** [R.5](../../ui/R5-wrappers-shadcn/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Feedback curto e consistente depois de cada ação (salvar, aprovar, cancelar) com `sonner`, no lugar de mensagens soltas na tela. Mensagens de erro só do catálogo (`docs/codigos-de-erro.md`). Bloqueado até o npm do ambiente permitir a instalação (`EALLOWSCRIPTS`, ADR 0015).

## Fora do escopo

Notificações internas (UC22), que continuam no sininho e em `/notificacoes`.

## Pronto quando

Instalação resolvida, `Toaster` no `AppShell`, regiões `aria-live`, teste de componente de sucesso e de erro do catálogo, e a definição de pronto do CLAUDE.md.

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
