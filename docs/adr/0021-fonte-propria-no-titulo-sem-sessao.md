# 0021 — Fonte própria no título do login

- **Status:** aceita
- **Data:** 2026-12-10
- **Contexto:** a pessoa responsável pediu título em maiúsculas, com fonte diferente, no login e no "Esqueci minha senha". A ADR 0015 define a Inter como fonte do app.
- **Decisão:** o título dessas duas telas usa Space Grotesk (`@fontsource-variable/space-grotesk`), hospedada no próprio app, pela classe `font-title`. O resto do app segue a ADR 0015, que continua valendo.
- **Alternativas descartadas:** só maiúsculas em Inter (não atende ao pedido); fonte de CDN (chamada a terceiros).
- **Consequências:** um pacote de fonte a mais; a fonte do título é definida em `src/index.css`, fora de `src/theme/typography.ts`.
