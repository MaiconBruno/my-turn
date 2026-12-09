# BE-30 · Corrigir o limite de tentativas de login

- **Feature:** acesso
- **Área:** Back-end
- **Fase:** 3
- **Roadmap:** 3.13
- **Origem:** arquitetura 6.1, UC01
- **Depende de:** [BE-09](../BE-09-autorizacao/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

> Corrigido na `feat/colaborador`: o login conta por IP + e-mail, por IP e por e-mail (arquitetura 6.1). Falta só listar `THROTTLE_LOGIN_IP_LIMIT` e `THROTTLE_LOGIN_EMAIL_LIMIT` no `.env.example`.

## Pronto quando

Testes de cada regra e de cada recusa, citando o UC/RF/RNF.

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
