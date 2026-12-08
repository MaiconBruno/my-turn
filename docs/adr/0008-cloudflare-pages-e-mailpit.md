# 0008 — Cloudflare Pages para o front publicado, Mailpit no ambiente local

- **Status:** aceita
- **Data:** 2026-12-08

## Contexto

Duas pontas de infraestrutura ficaram abertas: onde publicar o front (RNF17) e com que servidor de e-mail testar convite e recuperação de senha no ambiente local (RNF25).

## Decisão

**Publicação.** O build do Vite (arquivos estáticos) vai para o **Cloudflare Pages**. A rota `/api/*` do **mesmo domínio** é encaminhada para a API Nest.js, que fala com o PostgreSQL.

```mermaid
flowchart LR
  U[Navegador] -->|HTTPS| CF[Cloudflare<br/>mesmo domínio]
  CF -->|arquivos estáticos| P[Cloudflare Pages]
  CF -->|/api/*| A[API Nest.js]
  A --> D[(PostgreSQL)]
```

O Cloudflare **não participa do ambiente local**: ali o Nginx do container `web` faz o mesmo papel — serve o build e repassa `/api/*`.

**E-mail de teste.** **Mailpit** no Docker Compose: a API envia por SMTP na porta 47125, e a caixa de entrada web fica em 47025. Em produção, basta trocar as variáveis de SMTP.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **Front e API em domínios diferentes** | Exigiria CORS com credenciais e cookie `SameSite=None`, enfraquecendo a sessão sem ganho nenhum (ADR 0006). |
| **Vercel ou Netlify para o front** | Resolvem igualmente bem o estático. O Cloudflare foi escolhido porque o mesmo domínio já passa por ele, o que permite encaminhar `/api/*` e aplicar regras de limite de requisições **antes** da API, completando o throttler (arquitetura 6.1). |
| **Servir o front pelo próprio Nest** | Juntaria o ciclo de publicação dos dois lados e colocaria entrega de arquivo estático no caminho da API. |
| **MailHog** | Equivalente, mas sem manutenção ativa. O Mailpit é o sucessor prático, com interface melhor. |
| **SMTP real (Mailtrap, SendGrid em sandbox) no local** | Dependência de rede e de credencial para rodar o projeto na máquina. O ambiente local precisa subir com `make up` e nada mais. |
| **Não enviar e-mail no local, só registrar em log** | Convite e recuperação de senha **são** fluxos de e-mail: sem ver a mensagem e clicar no link, o fluxo não é testado de verdade. |

## Consequências

- No Pages, a SPA é servida **sem `404.html`**: as rotas do front caem no `index.html`, igual ao Nginx local.
- Em HTTPS, o cookie de sessão passa a ser marcado como `Secure`.
- A API confia no proxy à frente dela e lê o IP real de `CF-Connecting-IP` (Cloudflare) ou `X-Forwarded-For` (Nginx local). **Sem isso, todos os usuários pareceriam um só IP** e o limite por IP barraria a empresa inteira.
- Mailpit é só desenvolvimento: nenhuma configuração de produção aponta para ele.
- Toda porta do ambiente local está fora do padrão e configurável no `.env`: `web` 47080, `api` 47300, `db` 47432, Mailpit 47025 e 47125.
- **Revisita isso:** quando houver decisão sobre onde a API e o banco rodam em produção, que ainda está aberta.
