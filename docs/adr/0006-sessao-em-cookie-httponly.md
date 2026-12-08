# 0006 — Sessão em cookie `httpOnly` com JWT, usuário relido a cada requisição

- **Status:** aceita
- **Data:** 2026-12-08
- **Substituída em parte:** o trecho sobre o conteúdo do token ("apenas o id do usuário") foi substituído pela [ADR 0013](0013-versao-da-sessao-no-token.md).

## Contexto

Três regras pressionam o desenho da sessão:

- o bloqueio precisa valer **na hora**, sem novo login (RNF05, RF80);
- mudança de nível e anonimização também (RF07, RF81);
- com `must_change_password`, o sistema só libera a troca de senha (RF47).

E o front é uma SPA no mesmo domínio da API (ADR 0001).

## Decisão

- Login devolve um **JWT assinado em cookie `httpOnly`**, `SameSite=Lax`, `Secure` em HTTPS, validade de **8 horas**. O token carrega **apenas o id do usuário** (substituído pela ADR 0013).
- O guard **lê o usuário no banco a cada requisição**. Papel, bloqueio, anonimização e `must_change_password` vêm sempre do banco, nunca do token.
- Trocar ou redefinir a senha incrementa `USERS.session_version`, o que **encerra as outras sessões abertas**.
- Autorização em duas etapas: o guard de perfil confere o nível que a rota exige; o service confere o escopo de equipe com `common/access`.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **Token no `localStorage` com cabeçalho `Authorization`** | Fica legível para qualquer script na página (XSS). O cookie `httpOnly` não é acessível por JavaScript, e como front e API estão no mesmo domínio, não precisamos de cabeçalho. |
| **Papel e permissões dentro do JWT** | Seria mais rápido, mas um usuário bloqueado continuaria reservando até o token expirar — até 8 horas. Com 500 usuários, ler o usuário a cada requisição custa uma consulta por id, com índice. O preço é baixo e a regra fica correta. |
| **Sessão em memória do servidor** | Prenderia a API a uma instância com estado e perderia tudo a cada reinício (ADR 0002). |
| **Sessão em Redis** | Mesmo motivo do ADR 0002: um serviço a mais para resolver o que o cookie assinado já resolve. |
| **Refresh token** | Com 8 horas de validade e um sistema interno de jornada de trabalho, a renovação silenciosa não paga a complexidade de rotação e revogação. |
| **`SameSite=Strict`** | Quebraria a chegada pelos links de convite e de recuperação de senha, que vêm do cliente de e-mail. |

## Consequências

- Uma consulta por `id` a mais em cada requisição autenticada. Dentro do RNF12.
- Sem o cookie não há sessão: o front trata 401 limpando o estado e indo para `/login`.
- Os tokens de convite (7 dias) e de recuperação (1 hora) são aleatórios, de uso único, e guardados **só como hash** (RNF04). Não são JWT: precisam ser invalidáveis.
- `USERS.session_version` é a coluna que materializa "encerrar as outras sessões". Se essa regra for descartada, a coluna sai.
- **Revisita isso:** se a API passar a ter mais de uma instância, ou se o front for para outro domínio (aí o cookie exigiria CORS com credenciais).
