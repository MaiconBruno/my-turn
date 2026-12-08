# BE-09 · Sessão, perfil, escopo e limite de requisições

- **Status:** em andamento
- **Área:** Back-end
- **Fase:** 3
- **Roadmap:** 3.4, 3.5, 3.6
- **Origem:** RNF02, RNF05, ADR 0006, arquitetura 6
- **Depende de:** [BE-05](../back-end/BE-05-prisma-service.md), [BE-07](../back-end/BE-07-base-comum.md)

> Guards e `@CurrentUser` em revisão no PR #8. Faltam o escopo de equipe (3.5) e os limites das rotas que ainda não existem; a correção do limite de login é o [BE-30](BE-30-limite-de-login-por-email.md).

## Entregas

- [x] Guard de sessão, guard de perfil e `@CurrentUser`
- [ ] `isManagerOf`, `canActOnUser`, `canAddParticipant`
- [ ] Throttler com as chaves e limites por rota

## Pronto quando

Testes de cada regra e de cada recusa, citando o UC/RF/RNF.

E a definição de pronto do [CLAUDE.md](../../CLAUDE.md).
