# Falqon: arquitetura (v0.5)

Base: `docs/casos-de-uso.md` (v0.6) e `docs/requisitos.md` (v0.4). Este documento fecha as pendências de arquitetura (seção 6 dos casos de uso) e define a estrutura do sistema, das pastas e dos fluxos principais. Não há código de implementação aqui: o objetivo é validar as decisões antes de começar.

Histórico:
- v0.1 primeira versão.
- v0.2 front em TanStack Router (SPA com Vite) e TanStack Query; Cloudflare como destino do front publicado; portas fora do padrão; limite de requisições; instância única da API; Redis e balanceador registrados como fora do MVP.
- v0.3 estrutura de contexto para desenvolvimento orientado a IA: `CLAUDE.md` por nível, skills do projeto, `docs/`, `markdown/` (roadmap e histórico), README raiz, glossário, catálogo de erros, ADRs, comando único de verificação (seções 3 e 3.4).
- v0.4 pontos da seção 13 validados com o time: calendário próprio (ADR 0011), Scalar no lugar do Swagger UI (ADR 0012), demais itens aceitos.
- v0.5 árvores de pastas e grupos de rotas conferidos com o código (paginação, log, rotas de equipe, prévias de impacto).

Status das decisões:
- **Validada**: aprovada na conversa.
- **Proposta**: recomendação aguardando validação.
- **Herdada**: já decidida nos documentos anteriores.

## 1. Visão geral

Monólito modular com **uma única instância da API** (validada). Um front-end estático em React, uma API Nest.js e um PostgreSQL. Sem filas, sem cache externo, sem microsserviços. A separação comando/consulta (CQRS) acontece dentro da API e do mesmo banco (herdada, seção 4.1 dos casos de uso).

### 1.1 Ambiente local (Docker)

```mermaid
flowchart LR
  U[Navegador] -->|:47080| W[web<br/>Nginx + build estático]
  W -->|/api/*| A[api<br/>Nest.js :47300]
  A -->|Prisma| D[(db<br/>PostgreSQL 16 :47432)]
  A -->|SMTP :47125| M[mailpit]
  U -.->|:47025 caixa de entrada| M
```

| Container | Papel | Porta | Exposta na máquina |
|---|---|---|---|
| `web` | Serve o build estático e repassa `/api/*` para a API (mesma origem, sem CORS) | 47080 | sim |
| `api` | Regras de negócio, autenticação, agendador, envio de e-mail, limite de requisições | 47300 | não |
| `db` | PostgreSQL 16 | 47432 | sim (só para desenvolvimento) |
| `mailpit` (caixa de entrada web) | Leitura dos e-mails de teste (RNF25) | 47025 | sim |
| `mailpit` (SMTP) | Recebe os e-mails enviados pela API | 47125 | não; no `make dev` (API no host), só em 127.0.0.1 |

Todas as portas são **validadas**, fora do padrão e configuráveis no `.env`.

### 1.2 Ambiente publicado (Cloudflare)

> **Substituído pela ADR 0022:** o front é publicado na Vercel, a API na Render e o banco na Aiven. O `web/vercel.json` repassa `/api/*` para a API, mantendo o mesmo domínio. O desenho abaixo fica como registro da decisão anterior.

**Validada.** O Cloudflare não participa do ambiente local. Na versão publicada:

```mermaid
flowchart LR
  U[Navegador] -->|HTTPS| CF[Cloudflare<br/>mesmo domínio]
  CF -->|arquivos estáticos| P[Cloudflare Pages<br/>build do front]
  CF -->|/api/*| A[API Nest.js]
  A --> D[(PostgreSQL)]
```

- O build do front (arquivos estáticos do Vite) é publicado no Cloudflare Pages, que entrega o conteúdo estático pela rede do Cloudflare.
- A rota `/api/*` do mesmo domínio é encaminhada para a API. Front e API ficam no mesmo domínio, então o cookie de sessão funciona sem CORS, igual ao ambiente local.
- Em HTTPS, o cookie de sessão passa a ser marcado como `Secure`.
- O Cloudflare pode aplicar regras de limite de requisições antes da API, completando o limite da própria API (seção 6.1).

Decisões:
- **Validada:** Mailpit como servidor de e-mail de teste (fecha a pendência do RNF25).
- **Proposta:** ao subir, a API roda as migrações do Prisma e o seed. O seed só cria o admin inicial se não existir nenhum administrador (RF46), então pode rodar a cada subida sem efeito colateral.

## 2. Stack e bibliotecas

| Camada | Escolha | Status |
|---|---|---|
| Front-end | React + TypeScript + Vite, gerando SPA estática | Validada |
| Rotas | TanStack Router (rotas e parâmetros de URL tipados) | Validada |
| Estado de servidor | TanStack Query sobre o Axios (cache, recarga após mutação, polling do sininho) | Validada |
| Componentes | Shadcn/ui, ícones lucide-react | Herdada |
| Formulários | react-hook-form + zod | Validada |
| Calendário | Grade de dia, semana e mês própria, com componentes Shadcn e date-fns | Validada (ADR 0011) |
| Back-end | Nest.js + TypeScript, Prisma ORM | Herdada |
| Validação na API | class-validator nos DTOs | Validada |
| Contrato da API | OpenAPI gerado pelo `@nestjs/swagger`, exibido pelo **Scalar** em `/api/docs`, só em desenvolvimento | Validada (ADR 0012) |
| Limite de requisições | `@nestjs/throttler` com contadores em memória | Validada |
| Senha | bcrypt | Proposta (RNF01) |
| Datas e fuso | date-fns com suporte a fuso (`America/Sao_Paulo`) | Proposta (RNF19) |
| Agendador | `@nestjs/schedule` | Proposta |
| E-mail | Nodemailer via SMTP | Proposta |
| Banco | PostgreSQL 16 com a extensão `btree_gist` | Proposta (necessária para a restrição de exclusão, seção 5.1) |
| Qualidade | ESLint + Prettier + TypeScript estrito, nas duas pastas | Proposta (seção 3.4) |

**Por que SPA e não Next.js:** o back-end já é o Nest, então os recursos de servidor do Next.js (renderização no servidor, Server Actions, rotas de API) criariam uma segunda camada de servidor. O sistema é interno, com login, e não precisa de SEO. Uma SPA gera só arquivos estáticos, o que se encaixa direto no Cloudflare Pages.

Regras de senha (RF78) e mensagens de erro ficam duplicadas no front (zod) e na API (class-validator). São poucas regras, e evitar um pacote compartilhado mantém o projeto com duas pastas independentes. O catálogo `docs/codigos-de-erro.md` é a referência única das mensagens para os dois lados.

## 3. Estrutura de pastas

Convenção de idioma (proposta): **código em inglês** (nomes de arquivos, classes, tabelas, rotas da API); **textos da interface, documentação, contexto da IA e mensagens de commit em português**. O `docs/glossario.md` liga os dois.

### 3.1 Raiz

```
falqon/
├── README.md                 # para pessoas: o que é, como subir, portas, credenciais do seed, Mailpit, publicação
├── CLAUDE.md                 # contexto raiz para a IA (seção 3.4.1)
├── docker-compose.yml
├── package.json              # só ferramentas do repositório (husky, commitlint)
├── commitlint.config.mjs
├── .husky/                   # hooks de commit
├── .env.example              # portas, credenciais do seed, SMTP, limites de requisição (sem segredos reais)
├── Makefile                  # comandos únicos (`make` sozinho lista todos)
├── .editorconfig
├── .gitignore
├── .claude/
│   ├── settings.json         # permissões da IA no projeto e hooks de verificação (seção 3.4.4)
│   └── skills/               # skills do projeto, uma pasta por skill com SKILL.md (seção 3.4.2)
├── docs/                     # documentação do projeto: o quê e por quê
│   ├── casos-de-uso.md
│   ├── requisitos.md
│   ├── arquitetura.md
│   ├── modelagem.md          # diagrama, tabelas, enums, índices e restrições; espelha o schema.prisma
│   ├── glossario.md          # termo de negócio ↔ nome no código (reserva → Reservation, equipe → Team…)
│   ├── codigos-de-erro.md    # code, HTTP, mensagem em português, regra de origem (RF/RN)
│   ├── fluxos.md             # casos de uso, estados da reserva e sequências
│   ├── matriz-permissoes.md  # quem pode fazer o quê
│   ├── preview/              # capturas das telas usadas no README
│   └── adr/                  # uma decisão por arquivo, com alternativas descartadas
│       ├── 0001-spa-tanstack-em-vez-de-nextjs.md
│       ├── 0002-instancia-unica-sem-redis.md
│       ├── 0003-travas-no-postgres.md
│       └── …
├── tasks/                    # board por feature: uma pasta por tarefa (card.md e roadmap.md)
├── markdown/                 # acompanhamento do trabalho
│   ├── roadmap.md            # o que falta, por fase, com status e ligação a UC/RF
│   ├── history.md            # o que já foi feito, uma entrada por alteração ou definição
│   └── pull-requests.md      # PRs abertos, em develop e em main
├── docker/                   # apoio ao compose, inclusive o ambiente do E2E (ADR 0014)
├── e2e/                      # testes de ponta a ponta (ADR 0009)
├── api/
└── web/
```

O `Makefile` dá à IA e às pessoas os mesmos comandos. O principal é `make check`, que roda lint e verificação de tipos (`api/`, `web/`, `e2e/`), testes com cobertura e os de integração: é o critério objetivo de "terminei" para a IA.

### 3.2 API (`api/`)

Organizada por módulo de domínio. Cada módulo tem controller (HTTP), service (regras) e DTOs. Não há camada de repositório: os services usam o Prisma direto. O módulo de reservas é o único com separação explícita de comando e consulta, porque é onde está o CQRS.

```
api/
├── CLAUDE.md                # contexto da IA para a API (seção 3.4.1)
├── Dockerfile
├── package.json             # scripts: dev, build, lint, typecheck, test, test:cov, test:integration
├── tsconfig.json            # strict
├── eslint.config.mjs
├── .prettierrc
├── prisma/
│   ├── schema.prisma
│   ├── migrations/          # inclui SQL manual da restrição de exclusão e índices parciais
│   ├── seed.ts              # admin inicial + configurações padrão (funcionamento, regras por categoria)
│   └── seed-dev.ts          # dados de exemplo para desenvolvimento e testes manuais (usuários, equipes, recursos)
└── src/
    ├── main.ts
    ├── app.module.ts
    ├── health/              # verificação de saúde (GET /api/health)
    ├── config/              # leitura e validação das variáveis de ambiente
    ├── common/
    │   ├── prisma/          # PrismaService e helper de transação
    │   ├── auth/            # guard de sessão, guard de perfil, decorator @CurrentUser
    │   ├── access/          # escopo de equipe: isManagerOf, canActOnUser, etc. (RNF02)
    │   ├── rate-limit/      # configuração do throttler, chave por IP/e-mail/usuário, leitura do IP real
    │   ├── errors/          # BusinessRuleError, catálogo de códigos (espelha docs/codigos-de-erro.md), filtro global
    │   ├── time/            # conversão UTC ↔ America/Sao_Paulo, início/fim de dia
    │   ├── logging/         # log em JSON e request_id (RNF29)
    │   ├── pagination/      # parâmetros e formato das listas paginadas (RNF35)
    │   └── privacy/         # máscara de e-mail e de nome, URL sem token (RF82, RNF30, RNF31)
    ├── modules/
    │   ├── auth/            # login, logout, troca obrigatória, esqueci minha senha
    │   ├── profile/         # nome e senha do próprio usuário
    │   ├── users/           # consulta, promoção, bloqueio, anonimização
    │   ├── invitations/     # convidar, reenviar, cancelar, aceitar
    │   ├── teams/           # equipes, gerentes, transferências, passar/integrar
    │   ├── resources/       # cadastro, edição com impacto, inativação, reativação
    │   ├── settings/        # funcionamento, antecedência, limites
    │   ├── reservations/
    │   │   ├── commands/    # criar, alterar, aprovar, recusar, cancelar, participantes, sair
    │   │   ├── queries/     # agenda, minhas reservas, reservas da equipe
    │   │   ├── rules/       # validações puras: funcionamento, antecedência, limite, duração
    │   │   ├── locking/     # travas de recurso e de pessoa (seção 5.1)
    │   │   ├── projection/  # atualiza RESERVATION_AGENDA_VIEW na mesma transação
    │   │   └── visibility/  # aplica "ocupado" / nome conforme o perfil (RNF03)
    │   ├── reservation-impact/  # cancelamento em massa usado por recursos, settings e users
    │   ├── pending/         # tela única de pendências (leitura agregada)
    │   ├── notifications/   # criação, listagem, contador, marcar como lida
    │   ├── audit/           # gravação e consulta do log
    │   ├── mail/            # envio de convite e recuperação
    │   └── jobs/            # rotina de cancelamento automático
└── test/
    ├── integration/         # banco real: concorrência, travas, idempotência
    └── helpers/             # fábricas de dados de teste
```

Decisões:
- **Proposta:** sem a biblioteca `@nestjs/cqrs`. A separação comando/consulta é feita por pastas e services. A biblioteca acrescenta barramentos e eventos que o MVP não usa.
- **Proposta:** `reservation-impact/` concentra o "cancelar reservas afetadas e avisar" que se repete em inativação de recurso, edição de recurso, mudança de funcionamento, bloqueio e anonimização (RF08, RF18, RF69, RF71, RF81). Uma única implementação para as cinco situações.
- **Proposta:** testes unitários ficam ao lado do arquivo testado (`*.spec.ts`); os de integração ficam em `test/integration/`.
- **Proposta:** `seed-dev.ts` roda só por comando explícito (`make seed-dev`), nunca na subida automática. Serve para a IA e as pessoas testarem as telas sem cadastrar tudo à mão.

### 3.3 Front-end (`web/`)

As rotas ficam em `src/routes/` (roteamento por arquivos do TanStack Router) e só montam a tela. A lógica de cada área fica em `features/`: chamadas à API, hooks do TanStack Query, schemas de formulário e componentes.

```
web/
├── CLAUDE.md                # contexto da IA para o front (seção 3.4.1)
├── Dockerfile               # build do Vite + Nginx (ambiente local)
├── nginx.conf               # serve o build, devolve index.html nas rotas da SPA e repassa /api para a API
├── package.json             # scripts: dev, build, lint, typecheck, test, test:cov
├── tsconfig.json            # strict
├── eslint.config.mjs
├── .prettierrc
├── components.json          # configuração do Shadcn
└── src/
    ├── main.tsx, app.tsx, router.tsx
    ├── theme/               # cores e fonte, com teste de contraste (ADR 0015)
    ├── test/                # setup do Vitest, render com providers, MSW
    ├── routes/              # TanStack Router por arquivos
    │   ├── __root.tsx       # layout raiz, providers
    │   ├── login.tsx, convite.$token.tsx, redefinir-senha.$token.tsx, esqueci-senha.tsx
    │   ├── componentes.tsx  # vitrine, só em desenvolvimento
    │   └── _app/            # área logada: guarda de sessão, troca obrigatória e menu por perfil
    │       ├── index.tsx, trocar-senha.tsx
    │       ├── recursos/, reservas/, notificacoes.tsx, perfil.tsx   # todos os perfis
    │       ├── _staff/      # gerente e admin: usuários, equipes, pendências
    │       └── _admin/      # só admin: auditoria, configurações
    ├── lib/
    │   ├── http.ts          # instância do Axios (withCredentials, tratamento de 401, 429 e erro de regra)
    │   ├── query.ts         # QueryClient do TanStack Query
    │   ├── errors.ts        # code da API → mensagem (espelha docs/codigos-de-erro.md)
    │   └── date.ts          # formatação em America/Sao_Paulo
    ├── components/
    │   ├── ui/              # componentes gerados pelo Shadcn (não editar à mão, só via CLI)
    │   └── shared/          # lista, filtro, campos, confirmação com lista afetada e agenda/ (ADR 0011)
    └── features/
        ├── auth/            # cada feature: api.ts, queries.ts (chaves e hooks), schemas.ts, types.ts, components/
        ├── profile/
        ├── users/
        ├── teams/
        ├── resources/       # lista com filtro por categoria e cadastro
        ├── reservations/    # agenda do recurso, criar/alterar, participantes, minhas e da equipe
        ├── pending/
        ├── notifications/   # sininho, popup, timeline, popup de mudança de equipe
        ├── audit/
        ├── settings/
        └── preview/         # vitrine dos componentes (/componentes, só em desenvolvimento)
```

- Rotas em português na URL (o que o usuário vê); nomes de pastas de `features/` e de código em inglês.
- Filtros de tela (categoria, equipe, período, tipo de pendência, tipo e área da auditoria) ficam nos parâmetros de URL tipados do TanStack Router, então a tela filtrada pode ser recarregada ou compartilhada. A página de cada lista também vai na URL (`pagina`), menos a das listas dentro de um cartão de equipe; as listas vêm paginadas da API, em páginas de 10 (RNF35).
- Cada feature tem um arquivo de chaves do TanStack Query. Depois de uma mutação, a feature invalida as chaves afetadas (ex.: criar reserva invalida agenda do recurso e "minhas reservas").
- O controle de acesso no front (rotas e menus por perfil) é só conforto de navegação. Quem decide é a API (RNF02).
- No Cloudflare Pages, a SPA é servida sem `404.html`, então as rotas do front caem no `index.html`, como o Nginx faz localmente.

### 3.4 Contexto para desenvolvimento orientado a IA

Cada tipo de arquivo tem um papel, para a IA saber onde procurar e para nada ser escrito duas vezes:

| Onde | Responde | Quem lê |
|---|---|---|
| `docs/` | **O quê e por quê**: regras, requisitos, modelagem, decisões | IA e pessoas, sob demanda |
| `CLAUDE.md` (raiz, `api/`, `web/`) | **Como trabalhar aqui**: convenções, comandos, proibições, onde está cada coisa | IA, carregado automaticamente |
| `.claude/skills/` | **Como fazer uma tarefa repetida**, passo a passo | IA, quando a tarefa aparece |
| `markdown/roadmap.md` | **O que falta** | IA no início de cada sessão |
| `markdown/history.md` | **O que já foi feito** e o que ficou pendente | IA no início de cada sessão |
| `docs/adr/` | **Por que não fizemos de outro jeito** | IA antes de propor uma mudança de arquitetura |
| `README.md` | **Como rodar** | Pessoas |

Regra de ouro: o `CLAUDE.md` **aponta** para `docs/`, não copia regras de negócio. Regra duplicada envelhece em um dos lados.

#### 3.4.1 Arquivos `CLAUDE.md`

O Claude Code carrega o `CLAUDE.md` da raiz em toda sessão e o da pasta em que estiver trabalhando. Cada um deve ser curto (até cerca de 150 linhas).

**`CLAUDE.md` (raiz):**
- Uma frase sobre o sistema e o mapa de pastas.
- Stack, portas e comandos do `Makefile`.
- Mapa da documentação (tabela acima) e a ordem de leitura no início de uma sessão: `history.md` → `roadmap.md` → doc da área.
- Regras de trabalho: não criar features fora dos requisitos; não mudar decisão registrada em ADR sem propor e registrar uma nova; validar estrutura e modelagem antes de gerar código em lote.
- Convenção de idioma e de nomes (glossário).
- Rastreabilidade: citar UC/RF/RNF em nomes de testes e nas mensagens de commit.
- **Definição de pronto:** `make check` passando; testes da regra criados; `history.md` e `roadmap.md` atualizados; `docs/` atualizado se a regra mudou; ADR criado se houve decisão nova.
- Formato de commit (proposta: Conventional Commits em português, ex.: `feat(reservas): aprovar reserva pendente (UC16)`).

**`api/CLAUDE.md`:**
- Anatomia de um módulo e onde cada coisa fica.
- Toda escrita de reserva: transação, ordem das travas (recurso → pessoas), projeção, notificação e auditoria na mesma transação.
- Erros só via `BusinessRuleError` com código do catálogo; nunca mensagem solta.
- Escopo sempre conferido no service com `common/access`, além do guard.
- Datas: sempre por `common/time`; nunca `new Date()` para regra de calendário.
- E-mail sempre mascarado em auditoria e log.
- Proibições: sem `@nestjs/cqrs`, sem camada de repositório, sem Redis, sem apagar registro.
- Mudança de banco só por migração Prisma, com `docs/modelagem.md` atualizado.

**`web/CLAUDE.md`:**
- Rotas só montam a tela; lógica em `features/`.
- Toda chamada à API pelo `lib/http.ts` e por hooks do TanStack Query; nada de Axios solto em componente.
- Convenção de chaves do Query e invalidação depois de mutações.
- Formulários com react-hook-form + zod; mensagens do catálogo de erros.
- Componentes do Shadcn adicionados pela CLI; `components/ui/` não é editado à mão.
- Tema em `src/theme/` (cores e fonte, com teste de contraste); layout em `AppShell` (sidebar no desktop, folha no celular) e conteúdo em cartões do `components/shared/bento/` (ADR 0015). Telas montam `Page` e `Section` (cartão). Campos de formulário são `Field`, `SelectField`, `Textarea` e `FieldInput`, de `components/shared/`, no padrão sem borda de `field-style.ts` (ADR 0017). Aviso de sucesso de uma ação é toast com `sonner` (`Toaster` em `App`, `lib/notify.ts`, mensagem opcional no `useAction`); erro de regra fica no `ErrorAlert` do formulário.
- Datas exibidas sempre por `lib/date.ts` (horário de Brasília).
- Visibilidade e permissão vêm da API; o front não decide.
- Textos da interface em português do Brasil, telas responsivas (RNF14, RNF15).

#### 3.4.2 Skills do projeto (`.claude/skills/`)

Cada skill é uma pasta com um `SKILL.md`. O Claude Code só encontra skills do projeto em `.claude/skills/`, por isso a pasta fica ali e não em `skills/` na raiz.

| Skill | Quando usar | O que garante |
|---|---|---|
| `novo-modulo-api` | Criar um módulo Nest | Controller, service, DTOs, escopo, erros do catálogo, auditoria e testes no padrão |
| `comando-de-reserva` | Criar ou alterar um comando de reserva | Transação, travas na ordem certa, projeção, notificação e auditoria |
| `migracao-prisma` | Mudar o banco | Alteração no `schema.prisma`, SQL manual quando preciso (exclusão, índices parciais) e `docs/modelagem.md` atualizado |
| `nova-tela-web` | Criar uma tela | Rota, feature, chaves do Query, formulário zod, tratamento de erro e responsividade |
| `teste-de-concorrencia` | Testar uma regra de concorrência | Pedidos simultâneos contra o Postgres do Docker, com asserção sobre o resultado |
| `fechar-tarefa` | Ao terminar qualquer tarefa | Roda `make check`, atualiza `history.md` e `roadmap.md`, confere se `docs/` ou ADR precisam mudar |

#### 3.4.3 `markdown/roadmap.md` e `markdown/history.md`

**`roadmap.md`:** fases com tarefas, status (`a fazer`, `em andamento`, `feito`) e os UC/RF de cada tarefa. A IA pega a próxima tarefa daqui.

**`history.md`:** uma entrada por alteração ou definição, a mais recente no topo:
- data;
- o que foi feito (com UC/RF);
- decisões tomadas e ADRs criados;
- arquivos principais alterados;
- o que ficou pendente ou quebrado.

É a memória do projeto entre sessões da IA: uma nova sessão lê o topo do `history.md` e sabe exatamente onde parou.

#### 3.4.4 Outros itens de apoio à IA

- **`docs/glossario.md`:** a documentação está em português e o código em inglês. Sem o glossário, a IA inventa traduções diferentes para o mesmo termo (ex.: `booking` em um lugar, `reservation` em outro).
- **`docs/codigos-de-erro.md`:** fonte única de `code`, status HTTP e mensagem. API e front espelham esse arquivo.
- **`docs/modelagem.md`:** o diagrama e as decisões de modelagem saem do documento de casos de uso e passam a viver aqui, atualizados a cada migração.
- **`docs/adr/`:** registra decisões já tomadas (SPA, instância única, travas no Postgres, enums, CQRS sem biblioteca, Cloudflare) e as alternativas descartadas, para a IA não reabrir discussões encerradas.
- **Contrato da API (OpenAPI + Scalar, ADR 0012):** a documentação gerada em `/api/docs` (só em desenvolvimento) mostra à IA as rotas, DTOs e respostas reais na hora de construir o front.
- **`make check` + ESLint, Prettier e TypeScript estrito:** a IA verifica o próprio trabalho com um comando só, e as convenções ficam garantidas por ferramenta, não só por texto.
- **`.claude/settings.json`:** permissões do projeto (ex.: liberar `make`, `docker compose`, `npx prisma`; negar leitura de `.env`) e um hook que formata o arquivo depois de cada edição.
- **`seed-dev.ts`:** dados de exemplo para a IA e as pessoas testarem as telas e os fluxos.

## 4. API

### 4.1 Convenções

- REST com prefixo `/api`. JSON nas duas direções.
- Datas trafegam em ISO 8601 com fuso. O front envia e exibe no horário de Brasília; a API grava em UTC (RNF19).
- Formato único de erro: `{ code, message, details? }`. O `code` é estável (ex.: `SLOT_UNAVAILABLE`, `ACTIVE_LIMIT_REACHED`, `MANAGER_TEAM_LIMIT`, `RATE_LIMITED`) e o `message` é o texto em português do RNF16. Catálogo completo em `docs/codigos-de-erro.md`.

| Situação | HTTP |
|---|---|
| Não autenticado | 401 |
| Sem permissão ou fora do escopo de equipe | 403 |
| Registro não encontrado | 404 |
| Conflito de horário, de pessoa ou de versão | 409 |
| Regra de negócio violada (limite, antecedência, funcionamento, prazo) | 422 |
| Limite de requisições excedido | 429 (com `Retry-After`) |
| Erro técnico | 500 (mensagem genérica, detalhe só no log técnico) |

### 4.2 Grupos de rotas

| Grupo | Rotas principais | UC |
|---|---|---|
| `auth` | login, logout, sessão atual, troca obrigatória, esqueci a senha, redefinir senha | UC01, UC24 |
| `invitations` e `invitation-links` | criar, listar pendentes, reenviar, cancelar; validar token e aceitar (sem sessão, em `invitation-links`) | UC02, UC03, UC31 |
| `profile` | ver, editar nome, trocar senha | UC33 |
| `users` | listar paginado (filtro por equipe e busca por nome), opções para seletor, mudar nível, desbloquear; bloquear e anonimizar (com prévia) | UC04, UC05, UC27, UC34 |
| `teams` | listar, opções para seletor, detalhar, gerentes e membros paginados, nomes de todas (`directory`), criar, editar, gerentes (admin), adicionar membro, remover (admin), mover (admin) | UC06, UC25, UC28 |
| `team-transfers` | enviadas, candidatos (`candidates`), solicitar, cancelar; aceitar e recusar em `pending` | UC07, UC08, UC32 |
| `team-manager-requests` | enviados, candidatos (`candidates`), passar ou integrar; aceitar e recusar em `pending` | UC26 |
| `resources` | listar paginado (filtro por categoria), opções para seletor, detalhar, criar, editar (com prévia de impacto), inativar (com prévia), reativar | UC10, UC11, UC13, UC30 |
| `resources/:id/agenda` | ocupação do recurso num período | UC13 |
| `resources/:id/occupancy` | lugares do recurso num dia, para o mapa (ADR 0016) | UC13, RF86 |
| `settings` | funcionamento (com prévia de impacto), antecedência, limites | UC12 |
| `reservations` | criar, alterar, cancelar, participantes (com a versão lida), sair, detalhar, minhas, da equipe, busca de pessoas (`people`); aprovar e recusar ficam no módulo `pending` | UC14 a UC21 |
| `pending` | três listas paginadas (`/pending/reservations`, com filtros; `/pending/transfers`; `/pending/manager-requests`) | UC29 |
| `notifications` | listar (timeline), contador de não lidas, marcar uma, marcar todas, confirmar mudança de equipe | UC09, UC22 |
| `audit` | listar com filtro por tipo e área | UC23 |
| `health` | verificação de saúde da API, usada pelo Docker | — |

Ações com impacto (inativar, editar recurso, mudar funcionamento, bloquear, anonimizar) têm duas chamadas: uma **prévia**, que só lista as reservas afetadas, e a **execução**, que reconfere a lista dentro da transação (RNF28).

## 5. Decisões que fecham as pendências de arquitetura

### 5.1 Reservas simultâneas e conflito de pessoa (RNF06)

Três camadas, todas dentro da transação do comando de reserva:

1. **Trava do recurso.** O comando trava a linha do recurso (`SELECT … FOR UPDATE`) antes de checar disponibilidade. Dois pedidos para o mesmo recurso ficam em fila, e o segundo enxerga a reserva do primeiro. Isso resolve também o equipamento por quantidade: a soma das unidades é feita com o recurso travado.
2. **Trava das pessoas.** Para o conflito de pessoa (RF26), o comando trava cada pessoa envolvida (dono e participantes) com uma trava consultiva do Postgres por transação, chaveada pelo id do usuário. As travas são pegas sempre em ordem crescente de id, para evitar deadlock. Com as pessoas travadas, a checagem "essa pessoa já tem sala, estação ou veículo nesse período" é segura.
3. **Rede de segurança no banco.** Uma restrição de exclusão em `RESERVATION_STATUS_CONTROL` impede dois períodos sobrepostos para o mesmo recurso quando `occupies_slot` é verdadeiro e o recurso é individual. Se uma falha de código deixar passar, o banco recusa e a API devolve "horário não está mais disponível".

Ordem fixa das travas em qualquer comando: recursos (por id) → pessoas (por id). Os comandos em massa seguem a mesma ordem.

Comandos que mudam papel, bloqueio, gerentes ou membros pegam, antes de tudo, uma trava consultiva única (`lockMembership`). Assim as regras que contam pessoas (limite de 3 equipes, equipe sempre com gerente) valem com pedidos simultâneos. A decisão de reserva (UC16) depende de quem gerencia quem, então pega a mesma trava em modo compartilhado, **antes** dos recursos: decisões não esperam umas pelas outras, mas esperam a mudança de equipe em andamento.

As travas ficam no banco, e não na memória da API, porque são elas que garantem a regra mesmo com várias requisições simultâneas na mesma instância.

**Ajuste de modelagem proposto:** a restrição de exclusão precisa saber se o recurso é individual. Proposta: incluir em `RESERVATION_STATUS_CONTROL` o campo `is_exclusive` (verdadeiro para sala, estação e veículo; falso para equipamento e, pela ADR 0016, para mesa compartilhada), preenchido pelo comando.

### 5.2 Rotina de cancelamento automático (RNF27)

- `@nestjs/schedule` roda **a cada minuto** e cancela, numa única operação, toda reserva `pendente` com início em até 1 hora, gravando o motivo "não aprovada a tempo", liberando o horário, atualizando a agenda, notificando e auditando como ação automática.
- Para não depender da rotina para a regra, o comando de **aprovar** recusa a aprovação se já faltar 1 hora ou menos para o início. Assim, mesmo no intervalo de até um minuto entre execuções, nenhuma reserva é aprovada fora do prazo.
- Com uma única instância da API, a rotina roda uma vez por minuto, sem necessidade de trava contra execução dupla.

### 5.3 Idempotência das demais escritas

| Operação | Como evita duplicidade |
|---|---|
| Criar reserva | `command_id` único (herdada) |
| Alterar reserva | `version` (herdada) |
| Aprovar, recusar, cancelar, aceitar transferência ou pedido de equipe | Transição de status condicionada ao status atual. A segunda tentativa encontra o registro já decidido e recebe 409 com o estado atual. |
| Solicitar transferência | Índice único parcial: um pendente por colaborador (RF68) |
| Passar ou integrar equipe | Índice único parcial: um pendente por equipe e gerente de destino |
| Convidar | Índice único parcial: um convite ativo (não aceito, não cancelado) por e-mail. O reenvio cancela o anterior e cria outro na mesma transação. |
| Esqueci minha senha | Cada pedido invalida os links anteriores do mesmo usuário |

Não é necessário um cabeçalho de idempotência genérico além do `command_id` da reserva.

### 5.4 Estados como enums

**Proposta:** enums do Postgres declarados no `schema.prisma` para papel, categoria, modo de reserva, status de reserva, status de transferência e de pedido de equipe, tipo de pedido de equipe, tipo de notificação, tipo e área de auditoria. Os valores são fixos e definidos pelo código; tabelas de domínio só valeriam se o admin pudesse criar valores, o que não está no escopo.

### 5.5 Sincronização do lado de leitura

**Herdada e confirmada:** `RESERVATION_AGENDA_VIEW` é atualizada na mesma transação do comando, pelo `projection/`. Também é atualizada quando muda algo que ela copia: nome do recurso, nome do dono (inclusive na anonimização) e equipe do dono. Eventos e fila ficam para depois do MVP.

### 5.6 Auditoria e log técnico (RNF18, RNF29, RNF30)

| Situação | Onde grava | Transação |
|---|---|---|
| Ação de usuário bem-sucedida | `AUDIT_LOGS` tipo ação | Mesma transação da ação |
| Ação automática | `AUDIT_LOGS` tipo automática | Mesma transação da ação |
| Recusa por regra ou permissão | `AUDIT_LOGS` tipo recusa, com o `code` da regra | Separada, depois do rollback, pelo filtro global de exceções |
| Erro técnico | `AUDIT_LOGS` tipo erro (resumo, e-mail mascarado) **e** log técnico da aplicação (pilha completa) | Separada, pelo filtro global |
| Limite de requisições excedido | Só no log técnico | — |
| Escrita vinda de outra origem (6.2) | Só no log técnico | — |

- Cada requisição recebe um identificador (`request_id`) que vai no log técnico e no `details` da auditoria, ligando os dois.
- Log técnico: logger do Nest em JSON na saída padrão, lido com `docker compose logs`. Sem ferramenta extra.
- A máscara de e-mail é aplicada antes de gravar `details`. O `JsonLogger` ainda passa toda linha por `maskEmailsIn`, como rede de segurança contra quem esquecer (RNF30).
- Tokens que vão na URL (convite e redefinição de senha) são trocados por `:token` na API (`common/privacy`) e no Nginx antes de qualquer registro (RNF31). Um teste falha se uma rota com `:token` ficar sem máscara.
- O excesso de requisições não vai para a auditoria do admin: não é recusa por regra de negócio, e um ataque encheria o log.
- A recusa de origem também não: é proteção contra CSRF, não tentativa de uma pessoa sem permissão, e pode ser repetida sem sessão.

### 5.7 E-mail de teste (RNF25)

Mailpit no Docker (seção 1.1). A API envia por SMTP; em produção bastaria trocar as variáveis de SMTP.

## 6. Segurança

### 6.1 Limite de requisições

**Validado.** `@nestjs/throttler`, com contadores na memória da API. Como o MVP tem uma única instância, a memória basta e não há Redis. Os contadores zeram quando a API reinicia, o que é aceitável no MVP.

| Rota | Chave do limite | Limite |
|---|---|---|
| Login | IP + e-mail informado | 5 tentativas a cada 15 min |
| Login | IP | 100 tentativas a cada 15 min |
| Login | e-mail informado | 20 tentativas a cada 15 min |
| Esqueci minha senha | IP + e-mail informado | 3 pedidos por hora |
| Validar token e criar senha (convite e recuperação) | IP | 10 a cada 15 min |
| Criar convite e reenviar convite | usuário logado | 20 por hora |
| Demais rotas com login | usuário logado | 120 por minuto |
| Demais rotas sem login | IP | 30 por minuto |

- **Login e e-mails mais restritos:** são os pontos de força bruta e de envio de e-mails em massa. O login conta três chaves ao mesmo tempo, e o pedido só passa se nenhuma estourou: IP + e-mail barra a insistência numa conta; IP barra quem troca de e-mail (alto, porque a empresa inteira sai pelo mesmo endereço); e-mail barra a mesma conta atacada de vários IPs (acima do primeiro, para que um terceiro não deixe alguém de fora com poucas tentativas).
- **Rotas logadas por usuário, não por IP:** numa empresa, muita gente sai pelo mesmo IP.
- **Recusas contam:** o limite é aplicado antes de a API recusar o pedido por falta de sessão, troca de senha pendente, nível ou origem. Pedido sem sessão válida conta por IP, como rota sem login.
- **Resposta:** HTTP 429, código `RATE_LIMITED`, mensagem "muitas tentativas, tente novamente em alguns minutos" e cabeçalho `Retry-After`. O front mostra a mensagem.
- **IP real:** a API confia no proxy à frente dela e lê o IP de `X-Forwarded-For` (Nginx local) ou `CF-Connecting-IP` (Cloudflare). Sem isso, todos os usuários pareceriam um só IP.
- Os valores ficam em variáveis de ambiente.
- Na versão publicada, regras de limite do Cloudflare podem barrar o excesso antes de chegar à API.

### 6.2 Autenticação, sessão e autorização

- **Sessão:** login devolve um JWT assinado em cookie `httpOnly`, `SameSite=Lax` (e `Secure` em HTTPS), validade de 8 horas. O token carrega só o id do usuário e a `session_version` do momento do login (ADR 0013).
- **Usuário carregado a cada requisição:** o guard lê o usuário no banco a cada chamada (volume de até 500 usuários). Assim, mudança de nível, bloqueio e anonimização valem na hora, sem novo login (RNF05, RF80).
- **Troca obrigatória (RF47):** com `must_change_password` verdadeiro, a API só aceita a rota de troca de senha, a de sessão atual (`/auth/me`) e a de logout (ADR 0013).
- **Origem das escritas:** pedido que não é de leitura, vindo de outra origem, é recusado com 403 `FORBIDDEN_ROLE`, inclusive login e logout. A API confere `Sec-Fetch-Site` e, sem ele, `Origin` contra `APP_URL`.
- **Bloqueado (RF80):** acessa consultas; qualquer comando de reserva é recusado com 403 e o código `USER_BLOCKED`. Anonimizado: não autentica.
- **Autorização em duas etapas:** o guard de perfil confere o nível exigido pela rota; o service confere o escopo de equipe com os helpers de `common/access` (ex.: o gerente só aprova reserva de membro das equipes dele).
- **Tokens de convite e recuperação:** gerados aleatoriamente, enviados por e-mail, guardados só como hash (RNF04).

## 7. Tempo e fuso

- Colunas de data como `timestamptz`, gravadas em UTC.
- Toda regra de calendário (funcionamento, antecedência, "1 hora antes") é calculada em `America/Sao_Paulo` pelo `common/time`.
- Reserva por dia (veículo e equipamento por dia) é gravada como o intervalo do início do primeiro dia ao fim do último dia, no horário de Brasília, convertido para UTC. Assim, a checagem de sobreposição é a mesma para todas as categorias.
- "Em andamento" e "concluída" são derivadas do horário atual (herdada).

## 8. Notificações

- Gravadas na mesma transação do evento que as gera, uma cópia por destinatário (herdada).
- **Validada:** o front consulta o contador de não lidas a cada 30 segundos (polling do TanStack Query) e ao voltar para a aba. Sem WebSocket no MVP.
- O popup de mudança de equipe é uma notificação de tipo próprio que só sai da tela com a confirmação explícita (RF76). Gerentes e colegas recebem o mesmo tipo como aviso comum: o popup abre só quando o `userId` do `payload` é o do destinatário (RF13).
- Aviso com até 5 itens e o restante na timeline (RF43): o `payload` traz a lista completa, e o front mostra os 5 primeiros.

## 9. Fluxos principais

### 9.1 Criar reserva

```mermaid
sequenceDiagram
  participant F as Front
  participant C as Comando criar reserva
  participant DB as PostgreSQL
  F->>C: POST /api/reservations (command_id, recurso, período, participantes)
  C->>DB: command_id já existe? devolve o resultado anterior
  C->>C: perfil, bloqueio, escopo (em nome de quem, participantes da equipe)
  C->>C: regras puras: funcionamento, antecedência, duração, capacidade
  C->>DB: BEGIN
  C->>DB: trava recurso (FOR UPDATE) e pessoas (por id)
  C->>DB: limite de reservas ativas, disponibilidade / unidades, conflito de pessoa
  C->>DB: grava RESERVATIONS, PARTICIPANTS, STATUS_CONTROL (pendente ou confirmada)
  C->>DB: atualiza AGENDA_VIEW, cria notificações, grava auditoria
  C->>DB: COMMIT
  C-->>F: 201 com a reserva
  Note over C,F: Qualquer regra violada: ROLLBACK, auditoria de recusa e erro 409/422
```

Status inicial: `confirmada` se não exige aprovação ou se quem pede é gerente ou admin (RF28, RF30); `pendente` nos demais casos, com notificação para os gerentes da equipe do dono ou para o admin se não houver equipe (RF84).

### 9.2 Aprovar ou recusar

1. Confere o escopo (gerente da equipe do dono ou admin).
2. Confere o prazo: faltando 1 hora ou menos, recusa a aprovação (seção 5.2).
3. Muda o status de `pendente` para `confirmada` ou `recusada` usando a `version`; se já foi decidida, devolve 409.
4. Recusada: `occupies_slot` vira falso e o horário é liberado.
5. Atualiza a agenda, notifica o dono (com motivo, se houver) e audita, na mesma transação.

### 9.3 Ações com impacto em reservas

Usado por inativar recurso, editar recurso, mudar funcionamento, bloquear e anonimizar.

1. **Prévia:** a API calcula e devolve as reservas afetadas; o front mostra a lista para confirmação.
2. **Execução:** numa transação, trava os recursos e pessoas envolvidos, refaz a busca (RNF28), aplica a mudança, cancela cada reserva afetada com o motivo, mantém a em andamento quando a regra manda, atualiza a agenda, gera as notificações agrupadas e audita como ação automática ligada à ação do admin.

### 9.4 Convite e primeiro acesso

1. Admin ou gerente convida → API confere e-mail não cadastrado e sem convite ativo → grava o convite com hash do token → envia o e-mail (Mailpit no local).
2. Convidado abre o link → front valida o token → convidado cria a senha → API cria o usuário (com equipe, se houver), marca o convite como aceito e abre a sessão.
3. Se o envio do e-mail falhar, o convite continua gravado e o erro técnico vai para a auditoria; quem convidou pode reenviar.

### 9.5 Mudança de equipe

Transferência aceita, movimentação pelo admin, remoção ou rebaixamento executam na mesma transação: muda a equipe, passa as reservas pendentes para a nova fila (RF83), atualiza a equipe na agenda, cria o popup para o colaborador e os avisos para gerentes e membros da equipe de destino, e audita. O limite de 3 equipes por gerente é reconferido no aceite (RNF24).

## 10. Ajustes de modelagem propostos

Pequenos ajustes no modelo da seção 4 dos casos de uso, decorrentes das decisões acima:

| Ajuste | Motivo |
|---|---|
| `RESERVATION_STATUS_CONTROL.is_exclusive` | Restrição de exclusão só para recursos individuais (5.1) |
| Restrição de exclusão em `RESERVATION_STATUS_CONTROL` (recurso + período, quando ocupa o horário e é exclusivo) | Rede de segurança contra sobreposição (5.1) |
| `USERS.email` único | Convite de e-mail já cadastrado (RF65) |
| Índice único parcial em `INVITATIONS` (e-mail, convite ativo) | 5.3 |
| Índice único parcial em `TEAM_TRANSFERS` (colaborador, pendente) | RF68 |
| Índice único parcial em `TEAM_MANAGER_REQUESTS` (equipe e gerente de destino, pendente) | 5.3 |
| Índices de leitura em `RESERVATION_AGENDA_VIEW` (recurso + início; dono + início; equipe + início) e `NOTIFICATIONS` (usuário + lida) | RNF12 |
| Campos de status, papel, categoria e tipos como enums | 5.4 |

## 11. Testes

Pragmáticos e concentrados no que mais pode quebrar:
- **Unitários** nas regras puras de `reservations/rules` (funcionamento, antecedência, duração, fuso) e nos helpers de escopo.
- **Integração com banco real** (Postgres no Docker) para concorrência: dois pedidos simultâneos para o mesmo recurso, conflito de pessoa, unidades de equipamento, repetição de `command_id` e alteração simultânea.
- Nomes dos testes citam a regra de origem (ex.: `RF26: recusa sala no horário de outra reserva da mesma pessoa`).
- ~~Sem testes de ponta a ponta no front no MVP.~~ **Substituído pela ADR 0009:** teste de componente no front com Vitest + React Testing Library + MSW, ponta a ponta com Playwright em `e2e/`, e cobertura mínima de 95% (linhas, ramos, funções e instruções) em `api/` e em `web/`.

## 12. Fora do MVP (infraestrutura)

| Item | Motivo |
|---|---|
| Múltiplas instâncias da API | Validado: o MVP roda numa instância só. O volume (500 usuários, 1.000 reservas por dia) cabe com folga. |
| Balanceador de carga | Só faz sentido com várias instâncias. A API não guarda estado, então pode ser acrescentado depois sem mudar o código. |
| Redis | As travas ficam no Postgres, a sessão no cookie, a leitura rápida na `RESERVATION_AGENDA_VIEW` e o limite de requisições na memória da instância única. Passaria a ser útil só com várias instâncias (contadores de limite compartilhados). |
| Filas e eventos | Agenda e notificações são gravadas na mesma transação do comando. |
| WebSocket | O sininho usa polling. |

## 13. Pontos para validar

**Fechados em 2026-12-08** (tarefa 0.12 do roadmap):

| Ponto | Decisão |
|---|---|
| 1. Calendário | Próprio, com componentes Shadcn (ADR 0011) |
| 2. Sessão | Validada: cookie `httpOnly`, JWT de 8 horas, usuário relido a cada requisição (ADR 0006) |
| 3. Troca de senha encerra as outras sessões | Validada: sim, com `USERS.session_version` |
| 4. Rotina de cancelamento | Validada: a cada minuto, com a aprovação barrada a 1 hora do início |
| 5. Ajustes de modelagem da seção 10 | Validados, já aplicados em `docs/modelagem.md` |
| 6. Polling do sininho | Validado: 30 segundos e ao voltar para a aba |
| 7. Skills em `.claude/skills/` | Validado |
| 8. Itens de apoio à IA | Validados, com **Scalar no lugar do Swagger UI** (ADR 0012) |
| 9. Idioma e commit | Validados; commit conferido por commitlint (ADR 0010) |

Lista original, mantida para referência:

1. Calendário próprio com Shadcn ou biblioteca pronta (seção 2).
2. Sessão em cookie `httpOnly` com JWT de 8 horas e usuário relido a cada requisição (seção 6.2).
3. Trocar ou redefinir a senha encerra as outras sessões abertas? Exigiria um campo de versão de sessão em `USERS`. Recomendação: sim, por ser um comportamento de segurança esperado.
4. Rotina de cancelamento a cada minuto, com a aprovação também barrada a 1 hora do início (5.2).
5. Ajustes de modelagem da seção 10.
6. Polling do sininho a cada 30 segundos (seção 8).
7. Skills em `.claude/skills/` em vez de `skills/` na raiz (seção 3.4.2).
8. Itens de apoio à IA da seção 3.4.4 (glossário, catálogo de erros, `modelagem.md`, ADRs, Swagger, `make check`, `settings.json`, `seed-dev.ts`).
9. Convenção de idioma (código em inglês, interface e documentação em português) e formato de commit.

Na época, os próximos passos eram: o `schema.prisma` definitivo (a partir da seção 10) e o conteúdo das fases do `roadmap.md`.
