# BE-08 · Gravação da auditoria

- **Status:** em revisão
- **Área:** Back-end
- **Fase:** 3
- **Roadmap:** 3.11
- **Origem:** RF77, RNF18, RNF29, RNF30
- **Depende de:** [BE-05](../back-end/BE-05-prisma-service.md), [BE-07](../back-end/BE-07-base-comum.md)

> Em revisão no PR #8. O `request_id` vai em coluna própria. Ainda não há ação automática no sistema: o serviço já aceita o tipo.

## Entregas

- [x] Ação de usuário e ação automática na mesma transação
- [x] Recusa por regra e erro técnico em transação separada, pelo filtro global
- [x] E-mail mascarado e `request_id` em `details`

## Pronto quando

Testes de cada regra e de cada recusa, citando o UC/RF/RNF.

E a definição de pronto do [CLAUDE.md](../../CLAUDE.md).
