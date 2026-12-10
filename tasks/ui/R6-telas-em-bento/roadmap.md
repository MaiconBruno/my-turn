# R.6 · Telas em bento — roadmap

- **Status:** feito (4 partes em `develop`: #46, #47, #48 e #49); falta a conferência em celular pela pessoa responsável
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap geral:** [markdown/roadmap.md](../../../markdown/roadmap.md), item R.6
- **Card:** [card.md](card.md)

## Entregas

Divididas em quatro PRs, cada um derivado do anterior (ou da `develop`, se o anterior já foi mergeado).

- [x] **Parte 1 · Home, recursos e reservas** (#46, em `develop`): Home em grade bento (cartões Reservar e Próximas reservas), catálogo e gestão de recursos em cartão, reservas com cartões de filtros e de lista, nova reserva em cartões "Escolher recurso" e "Dados da reserva"; `bento.test.tsx`
- [x] **Parte 2 · Pendências, equipes e usuários** (#47; branch `refactor/ui-r6-2-pendencias-equipes-usuarios`): cartão "Filtros" nas pendências; cartão "Lista de usuários" com filtro e lista; cartão "Equipes" para o carregando e o vazio das duas telas de equipes. Os cartões de equipe, convites e transferências já eram `Section`
- [x] **Parte 3 · Notificações, perfil, auditoria e configurações** (#48; branch `refactor/ui-r6-3-notificacoes-perfil-auditoria-config`, empilhada sobre a parte 2): cartão "Avisos" (ação, erro e estados) nas notificações; "Filtros" e "Registros da auditoria" na auditoria; cartão de carregamento nas configurações. O perfil já tinha seus cartões (`Section`), então não mudou
- [x] **Parte 4 · Autenticação** (#49; branch `refactor/ui-r6-4-autenticacao`, empilhada sobre a parte 3): as cinco telas passam pelo `AuthCard`, que ganhou fundo `canvas` e o formulário num cartão bento (`shadow-card`, mesmo respiro dos cartões); `AuthCard.test.tsx`
- [ ] Conferência em celular pela pessoa responsável (RNF14)
- [x] Perfil redesenhado depois: cartão "Conta" e formulários lado a lado (#60, 2026-12-10)
