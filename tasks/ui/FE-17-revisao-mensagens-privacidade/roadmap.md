# FE-17 · Revisão de mensagens e privacidade — roadmap

- **Status:** feito
- **Fase:** 8
- **Roadmap geral:** [markdown/roadmap.md](../../../markdown/roadmap.md), item 8.2, 8.4
- **Card:** [card.md](card.md)

## Entregas

- [x] Mensagens de erro da API em tela contra `docs/codigos-de-erro.md`: os 68 códigos e textos de `lib/errors.ts` batem com o catálogo (o teste existente já cobra)
- [x] Mensagens de validação dos formulários (cerca de 20, só no front) não estavam no catálogo: nova seção 9 de `docs/codigos-de-erro.md` e teste em `lib/errors.test.ts` que falha se um `schemas.ts` tiver mensagem fora dela
- [x] Textos que vêm da API (notificações, mudança de equipe) conferidos no código: sem e-mail, horário de Brasília e `person` no aviso que cita nome, para a anonimização (RF81). O motivo digitado em recusa e cancelamento está em [pendências](../../../markdown/pendencias.md)
- [x] E-mail mascarado nas telas: o front só exibe o que a API devolve (`emailFor` nas equipes, `maskEmailsIn` na auditoria), nenhuma tela desmascara. Telas que mostram e-mail: equipe do gerente (mascarado, com teste), usuários e convites (admin), perfil (o próprio), aceite de convite (a própria pessoa). A busca de participantes mostra só nome e equipe (RF59). Teste novo da auditoria (RNF30)
