# FE-02 · Base da aplicação: HTTP, erros, layout

- **Status:** em andamento
- **Área:** Front-end
- **Fase:** 3
- **Roadmap:** —
- **Origem:** RNF14–RNF16, RNF19, arquitetura 3.3
- **Depende de:** [FE-01](../front-end/FE-01-esqueleto-web.md)

> Não é uma linha do roadmap: vem da arquitetura 3.3. No PR #8 entraram `lib/errors.ts` (só os códigos de acesso) e os componentes Shadcn de formulário. Faltam `lib/date.ts`, o tratamento de 401 em `lib/http.ts` e `components/shared/`.

## Entregas

- [ ] `lib/http.ts`, `lib/query.ts`, `lib/errors.ts`, `lib/date.ts`
- [ ] Área logada `_app/` com guarda de sessão e menu por perfil
- [ ] `components/shared/`: tabela, filtro, confirmação e aviso de conta bloqueada

## Pronto quando

Testes de componente (carregando, vazio, erro, com dados) e E2E dos UCs do card.

E a definição de pronto do [CLAUDE.md](../../CLAUDE.md).
