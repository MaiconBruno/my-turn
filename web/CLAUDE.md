# CLAUDE.md — web/ (React + Vite)

SPA estática do Falqon. TanStack Router (rotas por arquivos) + TanStack Query sobre Axios, Shadcn/ui. Leia primeiro o `CLAUDE.md` da raiz.

## Divisão de responsabilidade

```
src/routes/      só montam a tela: layout, guarda de sessão, parâmetros de URL
src/features/    a lógica de cada área
src/components/  ui/ (gerado pelo Shadcn) e shared/ (nossos componentes reaproveitados)
src/lib/         http, query client, erros, datas
```

**Rota não tem regra nem chamada de API.** Ela lê os parâmetros e renderiza o componente da feature.

## Anatomia de uma feature

```
features/<nome>/
├── api.ts          funções que chamam a API (usam lib/http)
├── queries.ts      chaves do Query e hooks (useX, useCreateX…)
├── schemas.ts      schemas zod dos formulários
├── types.ts        tipos de resposta da API
└── components/     telas e pedaços de tela da área
```

## Regras não negociáveis

- **Toda chamada à API** passa por `lib/http.ts` e por um hook do TanStack Query. Nunca Axios solto dentro de um componente.
- **Chaves do Query ficam em `queries.ts`**, nunca escritas à mão no componente. Depois de uma mutação, invalide as chaves afetadas (criar reserva invalida a agenda do recurso e "minhas reservas").
- **Formulários:** react-hook-form + zod. A mensagem de erro vem de `lib/errors.ts`, que espelha `docs/codigos-de-erro.md`.
- **Datas sempre por `lib/date.ts`** (horário de Brasília). Nunca formatar data à mão no componente.
- **Componentes do Shadcn entram pela CLI.** `components/ui/` não é editado à mão.
- **Visibilidade e permissão vêm da API.** O front não decide quem vê o nome de quem reservou nem quem pode aprovar: ele exibe o que a API devolveu. Esconder menu e rota por perfil é só conforto de navegação (RNF02, RNF03).
- **Filtros ficam na URL**, em parâmetros tipados do TanStack Router (categoria, equipe, período, tipo de pendência, tipo e área da auditoria), para a tela filtrada poder ser recarregada e compartilhada.
- **Textos em português do Brasil**, telas responsivas e usáveis em celular (RNF14, RNF15).

## Tratamento de resposta da API

`lib/http.ts` centraliza:

| Resposta | O que o front faz |
|---|---|
| 401 | limpa a sessão e manda para `/login` |
| 403 `USER_BLOCKED` | mostra o aviso de conta bloqueada para reservas |
| 409 / 422 | mostra a mensagem do catálogo de erros no formulário ou em toast |
| 429 `RATE_LIMITED` | mostra "muitas tentativas, tente novamente em alguns minutos" |
| 500 | mensagem genérica; nada de detalhe técnico na tela |

Com `must_change_password`, a área logada só libera a tela de troca de senha (RF47).

## Rotas

URL em português, arquivo em inglês quando for código de apoio:

```
/login  /esqueci-senha  /redefinir-senha/$token  /convite/$token
_app/
  /recursos  /recursos/$id            lista com filtro e agenda do recurso
  /reservas  /reservas/nova           criar, alterar, minhas, da equipe
  /pendencias                         tela única de aprovações
  /equipes   /usuarios
  /notificacoes  /perfil  /auditoria  /configuracoes
```

## Notificações

O sininho consulta o contador de não lidas a cada 30 segundos e ao voltar para a aba (polling do Query, sem WebSocket). O aviso mostra até 5 itens, e o resto fica na timeline. O popup de mudança de equipe só sai da tela com confirmação explícita (RF76).

## Scripts

`dev`, `build`, `lint`, `typecheck`, `test`. Na raiz, `make check` roda todos.
