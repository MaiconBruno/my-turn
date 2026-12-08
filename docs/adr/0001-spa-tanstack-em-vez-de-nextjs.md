# 0001 — SPA com React + Vite + TanStack, não Next.js

- **Status:** aceita
- **Data:** 2026-12-08

## Contexto

O back-end é uma API Nest.js. O front precisa de rotas, estado de servidor (cache e recarga após mutação) e um calendário. O sistema é **interno**, atrás de login, sem necessidade de SEO, e o destino publicado é o Cloudflare.

## Decisão

Front-end em **React + TypeScript + Vite**, gerando uma **SPA estática**, com **TanStack Router** (rotas e parâmetros de URL tipados) e **TanStack Query** sobre o Axios. Componentes do Shadcn/ui, formulários com react-hook-form + zod.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **Next.js** | Criaria uma segunda camada de servidor ao lado do Nest. Renderização no servidor, Server Actions e rotas de API do Next não têm uso aqui: a API já existe, o sistema tem login e não precisa de SEO. |
| **React Router** | Resolve rotas, mas não dá parâmetros de URL tipados. Os filtros de tela (categoria, equipe, período, tipo de pendência) vivem na URL, e a tipagem evita uma classe inteira de erro. |
| **Estado global (Redux, Zustand) para dados da API** | Quase todo o estado do sistema é estado de servidor. O TanStack Query já resolve cache, invalidação após mutação e o polling do sininho. |

## Consequências

- O build é um conjunto de arquivos estáticos, que entra direto no Cloudflare Pages.
- Front e API no mesmo domínio: o cookie de sessão funciona sem CORS, igual ao ambiente local com Nginx.
- As regras de senha e as mensagens de erro ficam duplicadas (zod no front, class-validator na API). São poucas, e o catálogo `docs/codigos-de-erro.md` é a referência única das duas. Evitamos um pacote compartilhado, mantendo `api/` e `web/` independentes.
- Rotas do front caem no `index.html` (Nginx no local, Pages na publicação).
- **Revisita isso:** se o sistema algum dia precisar de página pública indexável.
