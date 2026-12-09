# BE-07 · Erros, tempo e privacidade

- **Status:** em revisão
- **Área:** Back-end
- **Fase:** 3
- **Roadmap:** 3.1, 3.2, 3.3
- **Origem:** RNF16, RNF19, RF82, RNF30
- **Depende de:** [BE-02](../back-end/BE-02-config-e-logger.md)

> Erros e máscara em `develop` (PR #8); `common/time` no PR do painel administrativo.

## Entregas

- [x] `common/errors`: `BusinessRuleError`, catálogo e filtro global
- [x] `common/time`: UTC ↔ `America/Sao_Paulo`
- [x] `common/privacy`: máscara de e-mail

## Pronto quando

Testes de cada regra e de cada recusa, citando o UC/RF/RNF.

E a definição de pronto do [CLAUDE.md](../../CLAUDE.md).
