# 0022 — Publicação em Vercel (front), Render (API) e Aiven (banco)

- **Status:** aceita
- **Data:** 2026-12-10
- **Substitui:** a parte de publicação da ADR 0008. O Mailpit no ambiente local continua valendo.
- **Contexto:** a pessoa responsável pediu o sistema publicado com o front na Vercel, a API na Render e o PostgreSQL na Aiven. A ADR 0008 tinha escolhido o Cloudflare Pages e deixado em aberto onde a API e o banco rodariam.
- **Decisão:**
  - O build do Vite é publicado na **Vercel** (raiz `web/`). O `web/vercel.json` repassa `/api/*` para a API na Render e manda as demais rotas para o `index.html`. Front e API seguem no **mesmo domínio**, e o cookie de sessão funciona sem CORS (ADR 0006).
  - A API roda na **Render**, como Web Service com o `api/Dockerfile`, que aplica as migrações e o seed na subida. Health check em `/api/health`.
  - O banco é um PostgreSQL da **Aiven**, num banco próprio (`falqon`). A Aiven usa uma CA própria, então a `DATABASE_URL` termina em `?sslmode=require&uselibpqcompat=true`: só com `sslmode=require` o driver `pg` recusa o certificado.
- **Alternativas descartadas:** Cloudflare Pages (escolha da pessoa responsável pela Vercel); front chamando a API em outro domínio (exigiria CORS com credenciais e cookie `SameSite=None`, ADR 0008).
- **Consequências:**
  - A API passa a ver o IP da Vercel, não o de quem usa: com `trust proxy` em 1, o limite por IP (arquitetura 6.1) vira um limite compartilhado. Precisa de ajuste antes de uso real.
  - A Vercel e a Render não mascaram o token de convite e de redefinição de senha nos logs de acesso, como o `web/nginx.conf` faz (RNF31).
  - Em produção, o e-mail depende de um SMTP real nas variáveis da Render; sem ele, convite e recuperação de senha não chegam.
  - A URL da API fica fixa no `web/vercel.json`: mudar o serviço na Render muda esse arquivo.
  - No plano gratuito a API dorme após 15 minutos sem uso. O workflow `.github/workflows/manter-api-acordada.yml` chama `/api/health` a cada 10 minutos para mantê-la acordada.
