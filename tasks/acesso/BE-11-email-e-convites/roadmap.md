# BE-11 · E-mail e convites — roadmap

- **Status:** em andamento
- **Fase:** 3
- **Roadmap geral:** [markdown/roadmap.md](../../../markdown/roadmap.md), item 3.9
- **Card:** [card.md](card.md)

## Entregas

- [x] `modules/mail` via SMTP
- [x] Convidar, listar pendentes, reenviar e cancelar
- [x] Validar token e aceitar convite
- [x] Anonimizar quem convidou cancela os convites pendentes (RF81, roadmap 3.14)
- [x] Quando o gerente puder convidar (RF04): criar e reenviar convite devem pegar a `lockMembership` e reconferir quem pede, para o convite não escapar do cancelamento do RF81
