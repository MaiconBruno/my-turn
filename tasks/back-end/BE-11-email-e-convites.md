# BE-11 · E-mail e convites

- **Status:** em revisão
- **Área:** Back-end
- **Fase:** 3
- **Roadmap:** 3.9
- **Origem:** UC02, UC03, UC31, RF02–RF06, RF63–RF65
- **Depende de:** [BE-08](../back-end/BE-08-auditoria-gravacao.md), [BE-09](../back-end/BE-09-autorizacao.md)

> Convite pelo admin no PR do painel administrativo; convite pelo gerente (RF04) no PR do painel do gerente.

## Entregas

- [x] `modules/mail` via SMTP
- [x] Convidar, listar pendentes, reenviar e cancelar
- [x] Validar token e aceitar convite
- [x] Anonimizar quem convidou cancela os convites pendentes (RF81, roadmap 3.14)
- [x] Quando o gerente puder convidar (RF04): criar e reenviar convite devem pegar a `lockMembership` e reconferir quem pede, para o convite não escapar do cancelamento do RF81

## Pronto quando

Testes de cada regra e de cada recusa, citando o UC/RF/RNF.

E a definição de pronto do [CLAUDE.md](../../CLAUDE.md).
