# R.6 · Telas em bento

- **Feature:** ui
- **Área:** Front-end
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap:** R.6
- **Origem:** ADR 0015, RNF14, RNF33
- **Depende de:** [R.5](../../ui/R5-wrappers-shadcn/card.md), [R.9](../../ui/R9-campos-padronizados/card.md), [R.7](../../ui/R7-toast-sonner/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Levar ao bento todas as telas que ainda não estão: Home, recursos, reservas, pendências, equipes, usuários, notificações, perfil, auditoria, configurações e autenticação (`Page`/`Section` em cartão, respiro padrão, `QueryList`). Destrava FE-16 e FE-17. Só aparência e organização.

## Fora do escopo

Funcionalidade nova, regra de negócio, chamada de API nova e os mapas de espaço (fase 9).

## Pronto quando

Teste de componente por tela (carregando, vazio, erro, com dados), E2E dos UCs afetados sem regressão, contraste (RNF32) e conferência em celular (RNF14).

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
