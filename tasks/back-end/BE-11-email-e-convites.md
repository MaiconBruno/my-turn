# BE-11 · E-mail e convites

- **Status:** em andamento
- **Área:** Back-end
- **Fase:** 3
- **Roadmap:** 3.9
- **Origem:** UC02, UC03, UC31, RF02–RF06, RF63–RF65
- **Depende de:** [BE-08](../back-end/BE-08-auditoria-gravacao.md), [BE-09](../back-end/BE-09-autorizacao.md)

> No PR do painel administrativo: SMTP, convite pelo admin, reenvio, cancelamento e aceite. Falta o convite feito pelo gerente (RF04).

## Entregas

- [x] `modules/mail` via SMTP
- [x] Convidar, listar pendentes, reenviar e cancelar
- [x] Validar token e aceitar convite
- [x] Anonimizar quem convidou cancela os convites pendentes (RF81, roadmap 3.14)
- [ ] Quando o gerente puder convidar (RF04): criar e reenviar convite devem pegar a `lockMembership` e reconferir quem pede, para o convite não escapar do cancelamento do RF81

## Pronto quando

Testes de cada regra e de cada recusa, citando o UC/RF/RNF.

E a definição de pronto do [CLAUDE.md](../../CLAUDE.md).
