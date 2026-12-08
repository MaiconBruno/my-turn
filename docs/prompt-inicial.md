# Prompts do projeto

Entregável do teste prático ("prompt inicial utilizado para a implementação").

Os textos foram **recuperados em 2026-12-08 do histórico local do Claude Code, depois do início da implementação**, e estão como foram enviados, sem correção. Horários em UTC.

O levantamento que produziu `requisitos.md`, `arquitetura.md` e `casos-de-uso.md` aconteceu antes e não está aqui.

## 1. Prompt inicial: estrutura e documentação (16:47)

Enviado pela pessoa responsável, com `requisitos.md`, `arquitetura.md` e `casos-de-uso.md` anexados.

````text
Antes de tudo vamos criar readme de acordo com proposta do projeto, atualize a develop e a main depois, vamos usar esse 3 documentos para montar a estrutura inicial do projeto. 

* mude a origin para develop 
* prepare o primeiro commit com estrutura de pastas não crie nenhuma tela nem código agora somente arquivos de contexto e instruções .md seguindo as pastas
* instale os seguintes plugins/skills: caveman, UI/UX Pro max e me sugira outros que encaixe no projeto
* crie uml do banco e outros documentos importantes para projeto,
````

## 2. Instrução da fase 1 (17:09)

Escrita pelo Claude para uma sessão nova. O histórico mostra essa sessão interrompida cerca de um minuto depois.

````text
Background (from the session that started this one):
O Falqon é um sistema web interno de reserva de recursos compartilhados (salas, estações de trabalho, veículos, equipamentos), com equipes, aprovação por gerente, notificações internas e auditoria. É um teste prático de desenvolvimento.

O repositório está em `/home/pascal/git.projects.repo/Falqon/Project/My Turn`, remoto `git@github.com:MaiconBruno/my-turn.git`, trabalhando na branch `develop` (a `main` recebe o que está pronto). O commit anterior (`4e621a3`) fechou a fase 0: a árvore de pastas inteira e toda a documentação, sem uma linha de código.

Toda a decisão de projeto já está escrita no próprio repositório, e ele é a fonte de verdade. Leia, nesta ordem: `CLAUDE.md` da raiz (convenções, comandos, definição de pronto), `markdown/history.md` (topo: onde paramos), `markdown/roadmap.md` (as 9 fases), `docs/arquitetura.md` (seções 1, 2, 3 e 6), `api/CLAUDE.md` e `web/CLAUDE.md`. As decisões fechadas estão em `docs/adr/` (8 ADRs) e não devem ser reabertas.

Pontos de arquitetura que importam para esta fase: monólito modular com uma instância só da API (ADR 0002, sem Redis, sem fila, sem WebSocket); front é SPA estática em React + Vite + TanStack, não Next.js (ADR 0001); Cloudflare Pages na publicação e Mailpit no ambiente local (ADR 0008); nada é apagado no banco (ADR 0007); código em inglês, interface e documentação em português; commits em Conventional Commits em português citando o UC/RF de origem.

A fase 5 (reservas) está bloqueada por uma decisão de calendário que o time ainda não tomou, mas a fase 1 não depende disso.

Task:
Implemente a **fase 1 do roadmap — infraestrutura local**, tarefas 1.1 a 1.7 de `markdown/roadmap.md`. Trabalhe na branch `develop`, no repositório `/home/pascal/git.projects.repo/Falqon/Project/My Turn`.

O objetivo da fase, como está escrito no roadmap: **`make up` sobe tudo, e `make check` roda sem erro num projeto ainda vazio.**

Não implemente nenhuma regra de negócio, nenhuma tela de aplicação, nenhum módulo de domínio e nenhuma tabela. Isso é das fases 2 em diante. Aqui é só o esqueleto que compila, sobe e passa na verificação.

## O que entregar

**1.1 `docker-compose.yml`** com quatro serviços, nas portas validadas (todas fora do padrão, todas vindas do `.env`):

| Serviço | Papel | Porta | Exposta na máquina |
|---|---|---|---|
| `web` | Nginx servindo o build estático e repassando `/api/*` para a api | 47080 | sim |
| `api` | Nest.js | 47300 | não |
| `db` | PostgreSQL 16 | 47432 | sim, só desenvolvimento |
| `mailpit` | caixa de entrada web 47025, SMTP 47125 | 47025 / 47125 | 47025 sim, 47125 não |

O `db` precisa de volume nomeado para persistir, e de healthcheck; a `api` espera o `db` saudável. O PostgreSQL precisa da extensão `btree_gist` (ela entra por migração na fase 2, não aqui — só garanta que a imagem a suporta, o `postgres:16` padrão suporta).

**1.2 `.env.example`** com: portas dos quatro serviços, credenciais do Postgres, `DATABASE_URL`, credenciais do primeiro admin (`SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`), segredo do JWT, configuração de SMTP apontando para o Mailpit, e os limites de requisição da seção 6.1 da arquitetura. Sem nenhum segredo real. O `.gitignore` já ignora `.env` e libera `.env.example` — confira.

**1.3 `Makefile`** na raiz, com exatamente estes alvos: `up`, `down`, `logs`, `migrate`, `seed`, `seed-dev`, `test`, `lint`, `check`. O `check` roda lint, verificação de tipos e testes **das duas pastas** — é o critério objetivo de "terminei" para todo o projeto, então ele precisa falhar de verdade quando algo quebra. Inclua um `help` como alvo padrão.

**1.4 `api/`**: projeto Nest.js + TypeScript **estrito**, com ESLint, Prettier, `tsconfig.json`, `package.json` com os scripts `dev`, `build`, `lint`, `typecheck`, `test`, `test:integration`, e `Dockerfile`. Prefixo global `/api`. Declare as dependências que a arquitetura escolheu (Prisma, class-validator, `@nestjs/throttler`, `@nestjs/schedule`, `@nestjs/swagger`, Nodemailer, bcrypt, date-fns com fuso) mesmo que ainda não sejam usadas — mas **não** configure `@nestjs/cqrs`, que está proibido pelo ADR 0004. Swagger em `/api/docs` só em desenvolvimento. Não crie os módulos de domínio: as pastas já existem com `.gitkeep`.

**1.5 `web/`**: projeto Vite + React + TypeScript **estrito**, Tailwind, Shadcn/ui configurado (`components.json`), TanStack Router e TanStack Query instalados, ESLint, Prettier, scripts `dev`, `build`, `lint`, `typecheck`, `test`, `Dockerfile` (build do Vite + Nginx) e `nginx.conf` que serve o build, devolve `index.html` nas rotas da SPA e repassa `/api` para a api. Uma página placeholder mínima só para o build passar — **não** é tela da aplicação, e as rotas de verdade são da fase 3.

**1.6 `api/src/config/`**: leitura e **validação** das variáveis de ambiente na subida. Variável obrigatória que falta precisa derrubar a API com mensagem clara, não deixar o sistema subir quebrado.

**1.7 Logger**: logger do Nest em JSON na saída padrão (lido com `docker compose logs`, sem ferramenta extra), e um `request_id` por requisição que vai no log técnico — ele é o que liga o log técnico ao `details` da auditoria mais tarde (RNF29). Middleware ou interceptor, em `api/src/common/`.

## Como fechar

1. **Instale as dependências das duas pastas e rode `make check` de verdade.** A fase não está pronta se ele não passar. Se algo não puder ser verificado nesta máquina (Docker indisponível, por exemplo), diga claramente o que ficou sem verificação em vez de supor que funciona.
2. Siga a skill `fechar-tarefa` (`.claude/skills/fechar-tarefa/SKILL.md`): marque as tarefas 1.1 a 1.7 como `feito` em `markdown/roadmap.md`, e escreva a entrada nova **no topo** de `markdown/history.md`, com o que foi feito, as decisões, os arquivos principais e o que ficou pendente.
3. Se tomar alguma decisão de arquitetura que os documentos não cobriam (versão do Node, gerenciador de pacotes, runner de teste, versão do Tailwind), registre uma ADR nova em `docs/adr/` seguindo o formato do `docs/adr/README.md`, e acrescente a linha na tabela daquele README.
4. Atualize o `README.md` da raiz: a seção "Como rodar" está marcada como "ainda não aplicável" e passa a valer; ajuste também o aviso de estado no topo, que hoje diz que não há código.
5. Commit em `develop`, Conventional Commits em português, escopo `infra`. Não faça merge na `main` nem push na `main`: isso fica para o usuário decidir depois.

Shared notes folder for this group of sessions (outside the repo; read siblings' notes there, leave hand-over notes or large findings there instead of pasting them into messages): /home/pascal/.config/Claude/side-session-notes/local_b3b08e50-590b-4527-9704-e20c299d26e2
````

## 3. Fase 2 (18:38)

Enviado pela pessoa responsável.

````text
Enquanto o outro agente inicia fase 1, você é reponsavel por executar a fase 2 do sistema
````

## 4. Fase 1 (19:26)

Enviado pela pessoa responsável.

````text
vamos montar a infraestrutura e seguir todos as tarefas fase 1
````
