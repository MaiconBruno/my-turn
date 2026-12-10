# R.10 · Aplicar os componentes da vitrine em todos os fluxos

- **Feature:** ui
- **Área:** Front-end
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap:** R.10
- **Origem:** ADR 0015, ADR 0017, RNF14, RNF16, RNF33, RNF34
- **Depende de:** [R.5](../R5-wrappers-shadcn/card.md), [R.9](../R9-campos-padronizados/card.md), [R.7](../R7-toast-sonner/card.md), [R.6](../R6-telas-em-bento/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Todo componente que existe na vitrine `/componentes` (`ComponentesPage`) passa a ser usado nas telas reais, sem marcação própria no lugar. Hoje a vitrine mostra o padrão, mas parte das telas ainda monta o seu. Esta tarefa é a **varredura de conformidade** depois de R.5, R.9, R.7 e R.6: a R.6 organiza o layout das telas, e a R.10 confere que cada peça visível vem do componente compartilhado. Só aparência e organização: **nenhuma funcionalidade nova**, nenhuma regra alterada, nenhuma chamada de API nova.

**Componentes da vitrine a aplicar:**

| Componente | Onde deve aparecer |
|---|---|
| `BentoGrid` e `BentoCard`, `Page` e `Section` | toda tela da área logada |
| `Button` | todo botão e ação, sem `<button>` cru |
| `Field`, `SelectField`, `Textarea` | todo formulário, sem `<input>`, `<select>` ou `<textarea>` cru |
| `ErrorAlert` | todo erro de formulário e de carga, texto do catálogo |
| `InfoTip` | toda ajuda de campo ou de regra |
| `QueryList` | toda lista com carregando, vazio, erro e dados |
| `ImpactConfirm` | toda confirmação que cancela reservas (inativar, editar recurso, horário, equipe, bloqueio) |
| `StatusBadge` | todo estado de reserva em lista, detalhe, pendência e agenda |
| `Agenda`, `AgendaCalendar` | agenda do recurso e seletor de data da reserva |
| Linha do tempo de avisos | notificações |
| `BlockedNotice` | toda tela com ação de reserva para usuário bloqueado (RF80) |
| `AppShell` e toast (R.7) | moldura e feedback de ação |

**Varredura por perfil** (matriz em `docs/matriz-permissoes.md`):

- **Administrador:** recursos (cadastro, edição, inativação, reativação), configurações, auditoria, usuários e convites, equipes, pendências de quem não tem gerente.
- **Gerente:** pendências, equipes e transferências, reservas da equipe, usuários da própria equipe, nova reserva em nome de colaborador.
- **Colaborador:** catálogo, agenda do recurso, nova reserva, minhas reservas e participações, notificações, perfil, troca de senha.
- **Sem sessão:** login, esqueci a senha, redefinir, aceitar convite.

## Fora do escopo

Visão nova de tela, mapas de espaço (fase 9), regra de negócio, texto de erro fora do catálogo.

## Pronto quando

- Busca em `web/src/features` e `web/src/routes` sem `<button>`, `<input>`, `<select>`, `<textarea>`, `<table>` nem marcação de erro ou de selo feitos à mão onde existe componente compartilhado; exceções ficam listadas no roadmap da tarefa.
- Teste de componente atualizado nas telas que mudam e E2E dos UCs de cada perfil sem regressão, em desktop e celular.
- Contraste dos pares novos no `contrast.test.ts` (RNF32) e vitrine `/componentes` em dia.

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
