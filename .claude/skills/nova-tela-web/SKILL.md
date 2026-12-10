---
name: nova-tela-web
description: Criar uma tela no front do Falqon (rota do TanStack Router, feature com chaves do Query, formulário zod, tratamento de erro do catálogo e responsividade). Use ao construir qualquer tela de recursos, reservas, pendências, equipes, usuários, notificações, perfil, auditoria ou configurações.
---

# Nova tela no front

Leia antes: o UC da tela em `docs/casos-de-uso.md`, o que o perfil pode fazer em `docs/matriz-permissoes.md` e o nome da rota em `docs/glossario.md` (seção 6).

## 1. Rota — só monta a tela

`web/src/routes/`, roteamento por arquivos. **URL em português**, área logada dentro de `_app/`.

A rota faz três coisas e nada mais: declara os parâmetros de URL tipados, lê-os e renderiza o componente da feature. Sem chamada de API, sem regra.

Filtros vão **na URL**, não em `useState`: categoria, equipe, período, tipo de pendência, tipo e área da auditoria. Assim a tela filtrada pode ser recarregada e compartilhada.

## 2. Feature — a lógica

```
web/src/features/<nome>/
├── api.ts          chamadas, sempre por lib/http
├── queries.ts      chaves do Query e hooks
├── schemas.ts      schemas zod dos formulários
├── types.ts        tipos de resposta
└── components/     a tela e seus pedaços
```

Pasta em **inglês**, do glossário.

## 3. Chaves do Query e invalidação

Todas as chaves em `queries.ts`, nunca escritas à mão no componente:

```ts
export const reservationKeys = {
  all: ['reservations'] as const,
  mine: () => [...reservationKeys.all, 'mine'] as const,
  agenda: (resourceId: string, from: string, to: string) =>
    [...reservationKeys.all, 'agenda', resourceId, from, to] as const,
};
```

Depois de uma mutação, invalide **tudo o que aquela mutação muda**. Criar reserva invalida a agenda do recurso, "minhas reservas" e, se nasceu pendente, as pendências e o contador do sininho. Essa lista é a parte que mais se esquece.

## 4. Formulário

react-hook-form + zod, com os campos de `components/shared/` (`Field`, `SelectField`, `Textarea`, `FieldInput`; sem borda, ADR 0017), nunca `<input>` ou `<select>` crus. O schema fica em `schemas.ts` e repete as regras da API (as regras de senha do RF78, por exemplo) — a API continua sendo quem decide.

## 5. Erro

Nenhuma mensagem escrita no componente. O `code` que a API devolveu passa por `lib/errors.ts`, que espelha `docs/codigos-de-erro.md`. Faltou um `code` lá? Acrescente primeiro no documento.

- erro de campo → mostra no campo;
- erro de regra (409, 422) → `ErrorAlert` no formulário; sucesso da ação → toast (3º argumento do `useAction`, `lib/notify.ts`);
- 403 `USER_BLOCKED` → aviso de conta bloqueada para reservas;
- 429 → mensagem de "muitas tentativas".

## 6. Ação com impacto

Inativar recurso, editar recurso, mudar funcionamento, bloquear, anonimizar: **duas etapas**. Chame a prévia, mostre a lista do que será cancelado no diálogo de confirmação, e só então chame a execução. Reutilize o componente compartilhado de confirmação com lista afetada.

## 7. Detalhes que não são opcionais

- **Datas** sempre por `lib/date.ts` (horário de Brasília). Nunca formatar à mão.
- **Permissão e visibilidade vêm da API.** Se a resposta trouxe "ocupado" em vez do nome, mostre "ocupado"; não tente decidir no front.
- **Componentes do Shadcn entram pela CLI.** `components/ui/` não é editado à mão.
- **Responsivo e usável em celular** (RNF14): tabela larga vira lista em tela pequena.
- **Textos em português do Brasil** (RNF15).
- **Estados de tela:** carregando, vazio e erro. Lista vazia precisa dizer o que fazer, não ficar em branco.

## 8. Testes — obrigatórios, na mesma tarefa

Tela sem teste não está pronta. Siga as regras de "Testes" do `web/CLAUDE.md` (React Testing Library + MSW).

```
features/<nome>/components/<Tela>.test.tsx
  ✓ carregando → vazio → erro → com dados
  ✓ envio válido do formulário e o que a tela mostra depois (invalidação)
  ✓ cada erro do schema zod no campo certo
  ✓ erro da API: 409/422, 403 USER_BLOCKED, 429
  ✓ o que muda por perfil, quando a API devolve diferente (ex.: "ocupado")
features/<nome>/schemas.test.ts   regras do schema
e2e/<uc>-<nome>.spec.ts            fluxo principal do UC, quando ele fica completo
```

```tsx
it('RF26: mostra o conflito de pessoa devolvido pela API', async () => {
  server.use(http.post('/api/reservations', () =>
    HttpResponse.json({ code: 'PERSON_CONFLICT', message: '…' }, { status: 409 })));
  const user = userEvent.setup();
  renderWithProviders(<NewReservationForm />);
  await user.click(screen.getByRole('button', { name: 'Reservar' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/já tem reserva/);
});
```

`npm run test:cov` em `web/` precisa ficar em 95% ou mais.

## 9. Fechar

`make check`, depois a skill `fechar-tarefa`.

## Listas (RNF35)

Toda lista vinda da API é um `QueryList` paginado pela API, no máximo 10 itens por página: `PageQueryDto` e `toPaged` em `api/src/common/pagination/`; no front, `Paged<T>` e `toPage` em `lib/pagination.ts`, `pagination={{ page, data, onPageChange }}` no `QueryList`, `placeholderData: keepPreviousData` no hook e a página na URL. Seletor não usa a lista paginada: usa a rota `…/options`.
