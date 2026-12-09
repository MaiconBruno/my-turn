# R.6 · Telas em bento — roadmap

- **Status:** em andamento (parte 1 de 4 feita; parte 2 em revisão)
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap geral:** [markdown/roadmap.md](../../../markdown/roadmap.md), item R.6
- **Card:** [card.md](card.md)

## Entregas

Divididas em quatro PRs, cada um derivado do anterior (ou da `develop`, se o anterior já foi mergeado).

- [x] **Parte 1 · Home, recursos e reservas** (#46, em `develop`): Home em grade bento (cartões Reservar e Próximas reservas), catálogo e gestão de recursos em cartão, reservas com cartões de filtros e de lista, nova reserva em cartões "Escolher recurso" e "Dados da reserva"; `bento.test.tsx`
- [x] **Parte 2 · Pendências, equipes e usuários** (branch `refactor/ui-r6-2-pendencias-equipes-usuarios`): cartão "Filtros" nas pendências; cartão "Lista de usuários" com filtro e lista; cartão "Equipes" para o carregando e o vazio das duas telas de equipes. Os cartões de equipe, convites e transferências já eram `Section`
- [ ] **Parte 3 · Notificações, perfil, auditoria e configurações**
- [ ] **Parte 4 · Autenticação** (login, esqueci a senha, redefinir, aceitar convite e troca de senha)
- [ ] Conferência em celular pela pessoa responsável (RNF14)
