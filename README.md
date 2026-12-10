# Falqon My Turn

Sistema web interno para **gerenciamento e reserva de recursos compartilhados** de uma empresa: salas de reunião, estações de trabalho, veículos e equipamentos.

O sistema responde a três perguntas do dia a dia: *o que está livre agora*, *quem pode reservar o quê* e *quem precisa aprovar*. Tudo com histórico, e sem apagar nada.

**Versão 1.0.0** — veja o [CHANGELOG](CHANGELOG.md).

## O sistema em imagens

As telas estão separadas pelo perfil que as usa. Cada um vê só o que lhe cabe.

### Colaborador

Quem precisa de um lugar ou de um recurso escolhe a categoria, a data e o horário e, nas salas e estações, vê o **mapa do espaço** antes de confirmar. Depois acompanha, altera ou cancela as próprias reservas.

| Início | Catálogo de salas | Mapa de sala compartilhada |
| :---: | :---: | :---: |
| ![Início com as próximas reservas](docs/preview/03-inicio-colaborador.png) | ![Salas com andar, capacidade e descrição](docs/preview/04b-catalogo-salas.png) | ![Mapa da sala com 12 lugares](docs/preview/06d-mapa-de-lugares.png) |
| **Mapa de sala individual** | **Minhas reservas** | **Nova reserva** |
| ![Mapa da cabine de uma pessoa](docs/preview/06e-mapa-sala-individual.png) | ![Reservas confirmadas e aguardando aprovação](docs/preview/07-minhas-reservas.png) | ![Categorias para escolher o tipo de reserva](docs/preview/06-nova-reserva.png) |

### Gerente

O gerente aprova ou recusa reservas das equipes dele, acompanha a agenda do time e cuida das pessoas e das equipes.

| Início | Pendências | Reservas da equipe |
| :---: | :---: | :---: |
| ![Início do gerente](docs/preview/11-inicio-gerente.png) | ![Reservas para aprovar, transferências e passagens](docs/preview/12-aprovacoes-pendentes.png) | ![Reservas da equipe com o nome de quem reservou](docs/preview/20-reservas-da-equipe.png) |
| **Equipes** | **Detalhe da equipe** | **Usuários e convites** |
| ![Cartões das equipes](docs/preview/13-equipes.png) | ![Colaboradores, gerentes e integração](docs/preview/21-detalhe-equipe.png) | ![Lista de usuários e convites](docs/preview/14-usuarios.png) |

### Administrador

O administrador cadastra recursos, configura o funcionamento, gerencia usuários e equipes e acompanha a auditoria.

| Recursos | Configurações | Auditoria |
| :---: | :---: | :---: |
| ![Cadastro e lista de salas](docs/preview/15-recursos-admin.png) | ![Horário de funcionamento e limites de reserva](docs/preview/16-configuracoes.png) | ![Registros de ações de usuário](docs/preview/17-auditoria.png) |
| **Usuários** | **Equipes** | **Veículos cadastrados** |
| ![Lista de usuários com nível, bloqueio e exclusão](docs/preview/22-usuarios-admin.png) | ![Equipes e membros](docs/preview/23-equipes-admin.png) | ![Recursos da categoria veículo](docs/preview/24-recursos-veiculos-admin.png) |

<sub>Capturas do ambiente de desenvolvimento, com dados fictícios, as da área logada são anteriores ao nome "Falqon My Turn". Clique para ampliar. Percurso completo em [`docs/preview/PREVIEW.md`](docs/preview/PREVIEW.md).</sub>

> **Estado atual: fases 1 a 10 do [roadmap](markdown/roadmap.md) implementadas, em `develop`.**
> Falta apenas a conferência com leitor de tela (9.3); veja as [pendências](markdown/pendencias.md). As regras que valem estão em [`docs`](docs/).

## O que o sistema faz

| Área | Resumo |
|---|---|
| **Acesso** | Sem autocadastro. Entra-se por convite por e-mail (link de 7 dias, uso único). O primeiro administrador é criado por seed. |
| **Perfis** | Administrador (um só), gerente (até 3 equipes) e colaborador, com promoção e rebaixamento. |
| **Equipes** | Um colaborador em no máximo uma equipe. Transferência entre equipes com aceite das duas pontas, passagem e integração de gerentes. |
| **Recursos** | Quatro categorias: sala, estação de trabalho e veículo (individuais) e equipamento (por quantidade de unidades). Inativação em vez de exclusão. |
| **Reservas** | Sala por intervalo (até 3 h), estação por intervalo (até 8 h), veículo por dia, equipamento por horário ou por dia. Sem sobreposição e sem conflito de pessoa. Escolha no calendário, com mapa do espaço para salas e estações (inclusive mesa compartilhada, por lugares). |
| **Listas** | Paginadas na API (10 por página), com filtros de reservas e pendências guardados na URL e busca de usuários por nome. |
| **Aprovação** | Sala com capacidade maior que 1 e veículo precisam de aprovação do gerente da equipe (ou do admin). Reserva pendente já bloqueia o horário, e é cancelada se não for aprovada até 1 hora antes do início. |
| **Notificações** | Internas: sininho, timeline e popup. E-mail só para convite e recuperação de senha. |
| **Auditoria** | Log para o administrador, com ações de usuário, recusas por regra, ações automáticas e erros técnicos. |
| **Privacidade** | Só nome e e-mail. E-mail mascarado, anonimização de quem sai da empresa (LGPD). |

Detalhe completo das regras: [`docs/casos-de-uso.md`](docs/casos-de-uso.md) e [`docs/requisitos.md`](docs/requisitos.md).

## Arquitetura em uma frase

Monólito modular com **uma única instância da API**: front-end estático em React, API Nest.js e PostgreSQL. Sem filas, sem cache externo, sem microsserviços. A separação comando/consulta (CQRS) acontece dentro da API, no mesmo banco.

```mermaid
flowchart LR
  U[Navegador] -->|:47080| W[web<br/>Nginx + build estático]
  W -->|/api/*| A[api<br/>Nest.js :47300]
  A -->|Prisma| D[(db<br/>PostgreSQL 16 :47432)]
  A -->|SMTP :47125| M[mailpit]
  U -.->|:47025 caixa de entrada| M
```

Decisões, alternativas descartadas e fluxos: [`docs/arquitetura.md`](docs/arquitetura.md) e [`docs/adr/`](docs/adr/).

## Stack

| Camada | Escolha |
|---|---|
| Front-end | React + TypeScript + Vite (SPA estática), TanStack Router, TanStack Query, Axios, Shadcn/ui, lucide-react, sonner, react-hook-form + zod |
| Back-end | Nest.js + TypeScript, Prisma ORM, class-validator, `@nestjs/throttler`, `@nestjs/schedule`, Nodemailer |
| Banco | PostgreSQL 16 com a extensão `btree_gist` |
| Infra local | Docker Compose: `web`, `api`, `db`, `mailpit` |
| Publicação | Cloudflare Pages (front) + API no mesmo domínio em `/api/*` |
| Qualidade | ESLint, Prettier, TypeScript estrito, `make check` |
| Testes | Jest (API), Vitest + React Testing Library + MSW (front), Playwright (E2E), cobertura mínima de 95% |
| Commits | Conventional Commits validados por commitlint + husky |

## Portas

Todas fora do padrão e configuráveis no `.env`. As expostas escutam só em `127.0.0.1`, então não são acessíveis pela rede local:

| Serviço | Porta | Exposta na máquina |
|---|---|---|
| `web` (front + proxy `/api`) | 47080 | sim |
| `api` (Nest.js) | 47300 | não |
| `db` (PostgreSQL 16) | 47432 | sim, só em desenvolvimento |
| `mailpit` (caixa de entrada web) | 47025 | sim |
| `mailpit` (SMTP) | 47125 | não; só no `make dev`, em 127.0.0.1 |
| front com hot-reload (`make dev`) | 47090 | sim, em 127.0.0.1 |

O `make test-e2e` usa portas próprias (47081, 47433 e 47026), para não tocar no ambiente do `make up`.

## Como rodar

Pré-requisitos: Docker com Compose (ou Podman com um provedor de compose) e Node 24.

```bash
npm install        # na raiz: hooks de commit (commitlint e histórico)
make env           # cria o .env a partir do .env.example, se faltar
make up            # sobe tudo
make seed-dev      # opcional: dados de exemplo
```

Para o `make seed-dev`, preencha `SEED_DEV_PASSWORD` no `.env` **antes** do `make up` (o container só lê o `.env` ao ser criado; se editar depois, rode `make up` de novo). A API aplica as migrações e cria o primeiro administrador sozinha ao subir.

- Aplicação: <http://localhost:47080>
- Caixa de entrada de teste (Mailpit): <http://localhost:47025>
- Contrato da API (Scalar), só em desenvolvimento: <http://localhost:47080/api/docs>; o JSON do OpenAPI fica em `/api/docs/openapi.json` (ADR 0012)
- Credenciais do primeiro administrador: definidas no `.env` (`SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`). A troca de senha é obrigatória no primeiro acesso.
- `JWT_SECRET` (mínimo de 32 caracteres) assina o cookie de sessão. Um `.env` criado antes do login precisa receber essa linha.

### Hot-reload (`make dev`)

O `make up` roda as imagens de produção: mudança no código só aparece depois de reconstruir. Para ver cada mudança na hora:

```bash
make dev   # para api e web do Docker, sobe db e Mailpit, aplica migrações e o seed, e roda os dois no host
```

- Aplicação: <http://localhost:47090> (`DEV_WEB_PORT` no `.env`). Abra por `localhost`, não `127.0.0.1`: as escritas conferem a origem. O Vite repassa `/api` para a API em `localhost:$API_PORT`.
- API e Vite escutam só em 127.0.0.1. A API lê o `.env` da raiz (`DATABASE_URL` e `SMTP_HOST` apontando para `localhost`), e os links dos e-mails apontam para o Vite.
- `Ctrl+C` encerra os dois; se um cair, o outro cai junto. Encerre o `make dev` antes de rodar `make up`, que volta ao ambiente completo.
- `make seed-dev` e `make get-account` usam o container da API: rode-os com o `make up` no ar.

### Contas de teste (`make get-account`)

Depois de `make seed-dev`, o comando mostra o login e a senha de uma conta de teste:

```bash
make get-account TESTING=admin          # administrador
make get-account TESTING=manager        # gerente
make get-account TESTING=collaborator   # colaborador
```

- Não cria nem altera nada. Só lê a conta já cadastrada e imprime o login e a senha.
- A senha vem do `.env`: `SEED_DEV_PASSWORD` para gerente e colaborador, `SEED_ADMIN_PASSWORD` para o admin. Por isso o `.env` precisa dessas variáveis preenchidas antes do `make seed-dev`.
- Se a conta já trocou a senha, o comando avisa que a senha exibida pode não valer mais.
- Recusa rodar com `NODE_ENV=production`.

Comandos do `Makefile` (`make` sozinho lista todos):

| Comando | O que faz |
|---|---|
| `make install` / `env` | instala as dependências; cria o `.env` a partir do `.env.example`, se faltar |
| `make up` / `down` / `logs` | sobe, derruba e acompanha os containers |
| `make dev` | hot-reload: banco e Mailpit no Docker, API e front no host; ver abaixo |
| `make migrate` / `seed` / `seed-dev` | migrações, dados iniciais e dados de exemplo, dentro do container da API |
| `make get-account TESTING=<admin\|manager\|collaborator>` | mostra login e senha de uma conta de teste (ver acima) |
| `make lint` / `typecheck` / `test` | qualidade e testes, no host |
| `make test-cov` | testes com cobertura; falha abaixo de 95% em `api/` ou `web/` |
| `make test-integration` | testes de integração da API, com o Postgres no ar |
| `make check` | lint, tipos, testes com cobertura e integração: o critério de "terminei" |
| `make test-e2e` | Playwright num ambiente próprio, apagado ao final (antes, uma vez: `npm --prefix e2e run browsers`; ou use o Chrome instalado com `E2E_BROWSER_CHANNEL=chrome`) |

Sem Docker, troque o motor do compose: `make up COMPOSE="podman compose"`.

## Estrutura do repositório

```
.
├── README.md        # este arquivo: o que é e como rodar
├── CLAUDE.md        # contexto raiz para a IA
├── .claude/         # settings e skills do projeto
├── .husky/          # hooks de commit: commitlint e histórico obrigatório
├── package.json     # só ferramentas do repositório (husky, commitlint)
├── docs/            # o quê e por quê: regras, requisitos, modelagem, decisões
├── tasks/           # board por feature: uma pasta por tarefa (card.md e roadmap.md)
├── markdown/        # acompanhamento: roadmap, histórico e controle de PRs
├── docker-compose.yml
├── Makefile         # comandos únicos
├── .env.example     # variáveis do ambiente local (copie para .env)
├── docker/          # apoio ao compose: criação do banco, make dev e E2E
├── api/             # back-end Nest.js
├── web/             # front-end React
└── e2e/             # testes de ponta a ponta (Playwright)
```

## Documentação

| Arquivo | Responde |
|---|---|
| [`docs/casos-de-uso.md`](docs/casos-de-uso.md) | Atores, 34 casos de uso e todas as regras de negócio |
| [`docs/requisitos.md`](docs/requisitos.md) | 91 requisitos funcionais e 34 não funcionais, com rastreio aos UC |
| [`docs/arquitetura.md`](docs/arquitetura.md) | Estrutura do sistema, stack, pastas, travas, fluxos |
| [`docs/modelagem.md`](docs/modelagem.md) | UML do banco: entidades, enums, índices e restrições |
| [`docs/fluxos.md`](docs/fluxos.md) | Diagramas de casos de uso, sequência e estados da reserva |
| [`docs/matriz-permissoes.md`](docs/matriz-permissoes.md) | Quem pode fazer o quê, por perfil e escopo de equipe |
| [`docs/codigos-de-erro.md`](docs/codigos-de-erro.md) | Catálogo de `code`, HTTP e mensagem em português |
| [`docs/glossario.md`](docs/glossario.md) | Termo de negócio em português ↔ nome no código em inglês |
| [`docs/adr/`](docs/adr/) | Decisões de arquitetura, uma por arquivo, com o que foi descartado |
| [`markdown/roadmap.md`](markdown/roadmap.md) | O que falta, por fase |
| [`markdown/pendencias.md`](markdown/pendencias.md) | O que depende da pessoa responsável e limites conhecidos |
| [`markdown/history.md`](markdown/history.md) | O que já foi feito, uma entrada por alteração ou definição |
| [`markdown/pull-requests.md`](markdown/pull-requests.md) | O que está em revisão, em `develop` e em `main` |
| [`tasks/`](tasks/README.md) | Board por feature, com o status de cada tarefa |

## Convenções

- **Código em inglês** (arquivos, classes, tabelas, rotas da API); **interface, documentação e mensagens de commit em português**. A ponte entre os dois é o [glossário](docs/glossario.md).
- **Rastreabilidade:** todo commit e nome de teste cita o UC/RF/RNF de origem.
- **Commits:** Conventional Commits em português, cabeçalho de até 100 caracteres, por exemplo `feat(reservas): aprovar reserva pendente (UC16)`. Validado por commitlint ao commitar: rode `npm install` na raiz depois de clonar.
- **Testes:** toda feature nova nasce com teste; cobertura mínima de 95% em `api/` e `web/` ([ADR 0009](docs/adr/0009-estrategia-de-testes-e-cobertura.md)).
- **Histórico:** toda alteração ou definição gera uma entrada em [`markdown/history.md`](markdown/history.md).
- **Branches:** `develop` é a branch de trabalho; `main` recebe o que está pronto.
- **Fuso:** regras e exibição em `America/Sao_Paulo`; o banco grava em UTC.

## Fora do escopo do MVP

Notificações por e-mail, integração com calendários externos, app nativo, check-in/retirada/devolução, relatórios e dashboards, cobrança, recriação automática de reservas na reativação de recurso, exportação de dados pelo próprio usuário e fuso configurável. Na infraestrutura: múltiplas instâncias, balanceador, Redis, filas e WebSocket.
