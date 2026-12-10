# CLAUDE.md — web/ (React + Vite)

SPA estática do Falqon My Turn. TanStack Router (rotas por arquivos) + TanStack Query sobre Axios, Shadcn/ui. Leia primeiro o `CLAUDE.md` da raiz.

## Divisão de responsabilidade

```
src/routes/      só montam a tela: layout, guarda de sessão, parâmetros de URL
src/features/    a lógica de cada área
src/components/  ui/ (gerado pelo Shadcn) e shared/ (nossos componentes reaproveitados)
src/lib/         http, query client, erros, datas
src/test/        setup do Vitest, render com providers, handlers do MSW
```

**Rota não tem regra nem chamada de API.** Ela lê os parâmetros e renderiza o componente da feature.

## Anatomia de uma feature

```
features/<nome>/
├── api.ts          funções que chamam a API (usam lib/http)
├── queries.ts      chaves do Query e hooks (useX, useCreateX…)
├── schemas.ts      schemas zod dos formulários
├── types.ts        tipos de resposta da API
├── components/     telas e pedaços de tela da área
│   └── X.test.tsx  teste de cada componente, ao lado dele
└── *.test.ts       testes de queries.ts e schemas.ts
```

## Regras não negociáveis

- **Toda chamada à API** passa por `lib/http.ts` e por um hook do TanStack Query. Nunca Axios solto dentro de um componente.
- **Chaves do Query ficam em `queries.ts`**, nunca escritas à mão no componente. Depois de uma mutação, invalide as chaves afetadas (criar reserva invalida a agenda do recurso e "minhas reservas").
- **Formulários:** react-hook-form + zod. A mensagem de erro vem de `lib/errors.ts`, que espelha `docs/codigos-de-erro.md`.
- **Datas sempre por `lib/date.ts`** (horário de Brasília). Nunca formatar data à mão no componente.
- **Componentes do Shadcn entram pela CLI.** `components/ui/` não é editado à mão.
- **Tela nova usa os componentes de `components/shared/`** (vitrine em `/componentes`): `Page` e `Section` para o layout em cartões, `Field`, `SelectField`, `Textarea` e `FieldInput` nos campos (sem borda, ADR 0017), `QueryList`, `ErrorAlert`, `StatusBadge`, `ImpactConfirm`. Nada de `<input>`, `<select>`, `<textarea>` ou `<button>` crus.
- **Toda lista vinda da API usa `QueryList` com paginação no backend, no máximo 10 itens por página (RNF35).** A API devolve `{ items, total, page, pageSize }` (`lib/pagination.ts`), o `QueryList` recebe `pagination={{ page, data, onPageChange }}`, a página fica na URL (`pagina`), filtro novo volta para a primeira e a chave do Query leva página e filtros. Nunca paginar no front. Exceções, que trazem o conjunto completo por rota própria: seletores (`…/options`), agenda e calendário, e a confirmação de impacto. Única variação: as listas dentro de um cartão de equipe (`TeamPeople`) guardam a página no estado da tela, não na URL.
- **Sucesso de ação é toast:** passe a mensagem como 3º argumento do `useAction` (`lib/notify.ts`, `sonner`). Erro de regra continua no `ErrorAlert` do formulário.
- **Agenda é nossa** (ADR 0011): calendário próprio em `components/shared/agenda/`, feito com Shadcn e `lib/date.ts`. Nada de FullCalendar ou similar.
- **Visibilidade e permissão vêm da API.** O front não decide quem vê o nome de quem reservou nem quem pode aprovar: ele exibe o que a API devolveu. Esconder menu e rota por perfil é só conforto de navegação (RNF02, RNF03).
- **Filtros ficam na URL**, em parâmetros tipados do TanStack Router (categoria, equipe, período, tipo de pendência, tipo e área da auditoria), para a tela filtrada poder ser recarregada e compartilhada.
- **Textos em português do Brasil**, telas responsivas e usáveis em celular (RNF14, RNF15).
- Siga fielmente o solicitado e em caso de dúvida faça questionamento sobre a implementação, mas nunca suponha ou implemente algo que não foi solicitado. 
- Se algo que for realizado comprometer as medida de segurança você deve avisar mesmo em ambiente de development.
- Sempre atualize as documentação após uma implementação nova ou alteração. 

## Tratamento de resposta da API

`lib/http.ts` centraliza:

| Resposta | O que o front faz |
|---|---|
| 401 | limpa a sessão e manda para `/login` |
| 403 `USER_BLOCKED` | mostra o aviso de conta bloqueada para reservas |
| 409 / 422 | mostra a mensagem do catálogo de erros no formulário (`ErrorAlert`); o sucesso de uma ação usa toast (`useAction` com mensagem, `lib/notify.ts`) |
| 429 `RATE_LIMITED` | mostra "muitas tentativas, tente novamente em alguns minutos" |
| 500 | mensagem genérica; nada de detalhe técnico na tela |

Com `must_change_password`, a área logada só libera a tela de troca de senha (RF47).

## Rotas

URL em português, arquivo em inglês quando for código de apoio:

```
/login  /esqueci-senha  /redefinir-senha/$token  /convite/$token
_app/
  /                                   início, com as próximas reservas
  /trocar-senha                       troca obrigatória (RF47)
  /recursos  /recursos/$id            catálogo por categoria; agenda do recurso, só consulta (ADR 0019)
  /reservas  /reservas/nova           criar, minhas, da equipe
  /reservas/$id                       detalhe: alterar, participantes, cancelar, sair
  /pendencias                         tela única de aprovações
  /equipes   /usuarios
  /notificacoes  /perfil  /auditoria  /configuracoes
/componentes                          vitrine, só em desenvolvimento
```

## Notificações

O sininho consulta o contador de não lidas a cada 30 segundos e ao voltar para a aba (polling do Query, sem WebSocket). O aviso mostra até 5 itens, e o resto fica na timeline. O popup de mudança de equipe só sai da tela com confirmação explícita (RF76).

## Testes (ADR 0009)

Vitest + **React Testing Library** + `@testing-library/user-event` + `@testing-library/jest-dom`, ambiente `jsdom`, API simulada com **MSW**. Cobertura com `@vitest/coverage-v8`, **mínimo de 95%** em linhas, ramos, funções e instruções.

- **Teste do jeito que a pessoa usa.** Busque por papel e texto: `getByRole('button', { name: 'Reservar' })`, `getByLabelText`. `getByTestId` só quando não há papel nem texto acessível.
- **`userEvent`, não `fireEvent`.** Sempre `const user = userEvent.setup()` e `await user.click(...)`.
- **Espera assíncrona com `findBy*` ou `waitFor`.** Nunca `setTimeout` no teste.
- **Nunca mockar Axios, `lib/http` ou hook do Query.** A API é simulada no nível de rede pelo MSW (`src/test/msw/handlers.ts`), com resposta no formato `{ code, message }` do catálogo. Cenário de erro: `server.use(...)` dentro do próprio teste.
- **Render sempre por `src/test/render.tsx`**, que monta `QueryClient` novo por teste (com `retry: false`) e o router. Nada de cache vazando entre testes.
- **Todo componente de tela testa os quatro estados:** carregando, vazio, erro e com dados.
- **Formulário:** teste o envio válido, cada mensagem de erro do schema zod e o erro vindo da API (409/422 no formulário, 403 `USER_BLOCKED`, 429).
- **Mutação:** afirme a invalidação — depois de criar a reserva, a agenda e "minhas reservas" mostram a reserva nova.
- **Acessibilidade mínima:** o teste falha se o controle não tem nome acessível (é o que o `getByRole` já cobra).
- **Fora da cobertura:** `src/components/ui/` (gerado pelo Shadcn) e `src/routeTree.gen.ts`. Nossos componentes em `components/shared/` **entram** e são testados.
- Nome do teste cita o requisito: `RF40: colaborador vê "ocupado" no lugar do nome de quem reservou`.

## Scripts

`dev`, `build`, `lint`, `typecheck`, `test`, `test:cov` (falha abaixo de 95%). Na raiz, `make check` roda todos.
