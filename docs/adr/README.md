# Decisões de arquitetura (ADR)

Uma decisão por arquivo, com o que foi **descartado** e por quê. Serve para não reabrir discussão encerrada — nem por pessoas, nem pela IA.

| ADR | Decisão | Status |
|---|---|---|
| [0001](0001-spa-tanstack-em-vez-de-nextjs.md) | SPA com React + Vite + TanStack, não Next.js | aceita |
| [0002](0002-instancia-unica-sem-redis.md) | Uma instância da API, sem Redis, fila ou WebSocket | aceita |
| [0003](0003-travas-no-postgres.md) | Concorrência resolvida com travas no Postgres | aceita |
| [0004](0004-cqrs-sem-biblioteca.md) | CQRS por pastas, no mesmo banco, sem `@nestjs/cqrs` | aceita |
| [0005](0005-enums-do-postgres.md) | Estados como enums do Postgres, não tabelas de domínio | aceita |
| [0006](0006-sessao-em-cookie-httponly.md) | Sessão em cookie `httpOnly` com JWT, usuário relido a cada requisição | aceita |
| [0007](0007-inativacao-em-vez-de-exclusao.md) | Nada é apagado: inativação, bloqueio e anonimização | aceita |
| [0008](0008-cloudflare-pages-e-mailpit.md) | Cloudflare Pages para o front publicado, Mailpit no local | aceita; publicação substituída pela 0022 |
| [0009](0009-estrategia-de-testes-e-cobertura.md) | Unitário, integração e E2E (Playwright), RTL no front, cobertura mínima de 95% | aceita |
| [0010](0010-conventional-commits-com-commitlint.md) | Conventional Commits validados por commitlint, cabeçalho até 100 caracteres, histórico obrigatório | aceita |
| [0011](0011-calendario-proprio-com-shadcn.md) | Agenda com calendário próprio feito com componentes Shadcn | aceita |
| [0012](0012-scalar-para-documentacao-da-api.md) | Scalar, não Swagger UI, para a documentação da API | aceita |
| [0013](0013-versao-da-sessao-no-token.md) | Versão da sessão no token e `/me` liberado com troca pendente (complementa a 0006) | aceita |
| [0014](0014-ambiente-proprio-para-o-e2e.md) | E2E num ambiente próprio e descartável, com um único admin (complementa a 0009) | aceita |
| [0015](0015-identidade-visual-bento-e-sidebar.md) | Identidade visual: bento grid, sidebar, só modo claro e tema em TypeScript | aceita |
| [0016](0016-mapa-de-espaco-e-ocupacao-compartilhada.md) | Mapa de espaço e ocupação compartilhada (mesa com lugares, sem assento nomeado) | aceita; parte substituída pela 0018 |
| [0017](0017-campos-de-formulario-sem-borda.md) | Campos de formulário sem borda, com contraste por fundo (substitui parte da 0015) | aceita |
| [0018](0018-reserva-no-mapa-pelo-periodo.md) | Reserva no mapa pelo período escolhido, sem lugar clicável (substitui parte da 0016) | aceita |
| [0019](0019-nova-reserva-no-mapa-e-catalogo-sem-passos.md) | Reserva no mapa em "Nova reserva"; tela do recurso só com a agenda (substitui parte da 0018) | aceita |
| [0020](0020-calendario-para-equipamento-e-veiculo.md) | Equipamento e veículo reservados no calendário (substitui parte da 0018 e da 0019) | aceita |
| [0021](0021-fonte-propria-no-titulo-sem-sessao.md) | Fonte própria no título do login | aceita |
| [0022](0022-publicacao-em-vercel-render-e-aiven.md) | Publicação em Vercel (front), Render (API) e Aiven (banco) (substitui parte da 0008) | aceita |

## Como escrever uma ADR

Arquivo `NNNN-titulo-em-kebab-case.md`, numeração sequencial, e este formato:

```markdown
# NNNN — Título

- **Status:** proposta | aceita | substituída por NNNN
- **Data:** AAAA-MM-DD
- **Contexto:** o problema, e o que o restringe (requisito, volume, prazo)
- **Decisão:** o que fazemos, no presente do indicativo
- **Alternativas descartadas:** cada uma com o motivo
- **Consequências:** o que ganhamos, o que aceitamos como custo, o que revisita isso
```

Uma decisão não é alterada: ela é **substituída**. O arquivo antigo fica, com o status apontando para o novo.
