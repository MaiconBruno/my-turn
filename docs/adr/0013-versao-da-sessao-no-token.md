# 0013 — Versão da sessão no token e `/me` liberado com troca de senha pendente

- **Status:** proposta
- **Data:** 2026-12-08
- **Contexto:** a ADR 0006 diz que o token carrega apenas o id do usuário e que trocar a senha incrementa `USERS.session_version` para encerrar as outras sessões. Sem a versão no token, não há com o que comparar. E com `must_change_password` (RF47) o front precisa saber quem está logado para abrir a tela de troca.
- **Decisão:** o JWT carrega o id do usuário (`sub`) e a `session_version` do momento do login (`sv`); o guard recusa com `SESSION_REVOKED` quando ela difere da gravada. Com a troca pendente, a API aceita a troca de senha, o logout e a consulta da sessão atual (`/auth/me`). O restante da ADR 0006 continua valendo.
- **Alternativas descartadas:**
  - comparar a data de emissão do token com a data da troca de senha: exige outra coluna e erra com trocas no mesmo segundo;
  - bloquear `/auth/me` com a troca pendente: o front teria de adivinhar o estado pelo código de erro e não mostraria quem está logado.
- **Consequências:** o token continua sem papel nem permissão. `/auth/me` devolve só os dados do próprio usuário.
