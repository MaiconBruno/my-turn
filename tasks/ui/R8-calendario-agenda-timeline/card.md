# R.8 · Calendário, agenda do recurso e timeline de notificações no bento

- **Feature:** ui
- **Área:** Front-end
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap:** R.8
- **Origem:** ADR 0015, ADR 0011, RF22, RF43, RNF14, RNF33
- **Depende de:** R.4 (PR #24, sidebar e `Page`/`Section` em cartão)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Levar ao sistema de design bento as três telas com mais conteúdo temporal: o seletor de data, a agenda do recurso e a linha do tempo de notificações. Só aparência e organização: **nenhuma funcionalidade nova**, nenhuma regra de negócio alterada, nenhuma chamada de API nova.

- **Calendário:** `Calendar` do Shadcn (ADR 0011) como seletor de data, em português, convertendo o dia `AAAA-MM-DD` por `lib/date.ts` para o dia não mudar por fuso (RNF19).
- **Agenda do recurso:** cartões Recurso, Escolher data e Agenda; dias por superfície (hoje em destaque, fechado apagado); no mês do celular todos os dias aparecem, os livres em linha compacta (RF22).
- **Estado da reserva:** selo `StatusBadge` com os tokens `status-*`, no lugar do texto entre parênteses no nome do link.
- **Timeline de notificações:** um cartão por dia e um ponto por aviso (cheio e laranja quando não lido, apagado quando lido), mantendo o texto "Não lida" para leitor de tela (UC22, RF43, RNF33).

## Fora do escopo

Visibilidade e permissão (vêm da API, RF40, RNF03), dados mostrados em cada ocupação, regras de reserva, e qualquer biblioteca de calendário de terceiros (ADR 0011).

## Pronto quando

Teste de componente de cada peça nova (carregando, vazio, erro, com dados, nos casos em que se aplica), contraste dos novos pares de cor dentro do teste de WCAG AA (RNF32), E2E dos UCs afetados (UC13, UC22) e a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
