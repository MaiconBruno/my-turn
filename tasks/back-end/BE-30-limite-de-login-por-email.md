# BE-30 · Corrigir o limite de tentativas de login

- **Status:** em revisão
- **Área:** Back-end
- **Fase:** 3
- **Roadmap:** 3.13
- **Origem:** arquitetura 6.1, UC01
- **Depende de:** [BE-09](../back-end/BE-09-autorizacao.md)

> Corrigido na `feat/colaborador`: o login conta por IP + e-mail, por IP e por e-mail (arquitetura 6.1). Falta só listar `THROTTLE_LOGIN_IP_LIMIT` e `THROTTLE_LOGIN_EMAIL_LIMIT` no `.env.example`.

## Entregas

- [x] Somar um limite por IP no login, considerando que numa empresa muita gente sai pelo mesmo IP
- [x] Teste que falha hoje: e-mails diferentes tentados do mesmo IP

- [x] Definir o limite por e-mail, somado ao de IP + e-mail (um limite só por e-mail permite a um terceiro travar o login de outra pessoa)
- [x] Ajustar `common/rate-limit` e as variáveis de ambiente
- [x] Atualizar a tabela e o texto da arquitetura 6.1
- [x] Teste que falha hoje: a mesma conta tentada de IPs diferentes

## Pronto quando

Testes de cada regra e de cada recusa, citando o UC/RF/RNF.

E a definição de pronto do [CLAUDE.md](../../CLAUDE.md).
