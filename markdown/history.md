# Histórico

Uma entrada **por alteração ou definição do projeto**, a mais recente no topo. Várias no mesmo dia são normais. É a memória do projeto entre sessões: uma sessão nova lê o topo daqui e sabe onde paramos.

Formato de cada entrada: data · o que foi feito (com UC/RF) · decisões e ADRs · arquivos principais · o que ficou pendente.

---

## 2026-12-10 — API da Render sempre acordada (ADR 0022)

**O que foi feito** — workflow `manter-api-acordada` no GitHub Actions chama `/api/health` a cada 10 minutos, para a API no plano gratuito da Render não dormir e o primeiro acesso não levar cerca de 1 minuto. Também roda manualmente (`workflow_dispatch`).

**Decisões e ADRs** — complementa a ADR 0022, sem mudar decisão. Um `curl` agendado, não um agente de IA: não consome tokens. O uso contínuo (cerca de 744 h/mês) cabe nas 750 h gratuitas da Render.

**Arquivos principais** — PR #83; `.github/workflows/manter-api-acordada.yml`.

**Documentação** — ADR 0022 (consequência nova). Nada mais precisou mudar.

**Pendente** — o agendamento só vale depois da promoção para `main`; o GitHub desliga agendamentos de repositório sem atividade por 60 dias.

---

## 2026-12-10 — Publicação em Vercel, Render e Aiven (ADR 0022)

**O que foi feito** — sistema publicado: banco `falqon` criado no PostgreSQL da Aiven, API na Render (`falqon-api`, Docker da pasta `api/`, migrações e seed aplicados na subida) e `web/vercel.json` para publicar o front na Vercel, repassando `/api/*` para a Render no mesmo domínio (RNF17).

**Decisões e ADRs** — ADR 0022 substitui a parte de publicação da ADR 0008 (Cloudflare Pages), a pedido da pessoa responsável. `DATABASE_URL` da Aiven com `sslmode=require&uselibpqcompat=true`.

**Arquivos principais** — PR #81; `web/vercel.json`, `docs/adr/0022-publicacao-em-vercel-render-e-aiven.md`.

**Documentação** — `README.md` (linha de publicação), `docs/arquitetura.md` (aviso na seção 1.2), índice das ADRs.

**Pendente** — SMTP real na Render; IP real atrás da Vercel para o limite por IP (6.1); máscara de token nos logs da Vercel e da Render (RNF31).

---

## 2026-12-10 — Conflito da promoção para `main` (PR #79)

**O que foi feito** — o #76 entrou na `main` com squash, e o #79 passou a acusar conflito. Merge da `main` em `develop` mantendo o conteúdo de `develop` (a `main` era idêntica a `develop` no #77), sem alterar arquivo do sistema.

**Decisões e ADRs** — nenhuma. O PR de sincronização e as promoções para `main` entram como merge commit, sem squash.

**Arquivos principais** — `markdown/pull-requests.md`.

**Documentação** — só o histórico e o painel de PRs.

**Pendente** — merge do #79 pela pessoa responsável.

---

## 2026-12-10 — Ajustes da revisão do PR #78

**O que foi feito** — corrigidas as três citações apontadas na revisão: texto do RNF36 (a recuperação de senha mostra cadeado e chave), total de requisitos não funcionais no README e comentário do `SecurityShowcase`.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `docs/requisitos.md`, `README.md`.

**Documentação** — a própria alteração.

**Pendente** — merge do PR #78.

---

## 2026-12-10 — Pendências resolvidas e `markdown/pendencias.md` removido

**O que foi feito** — a pedido da pessoa responsável, resolvido o que dava e apagado o arquivo.

- `/reservas` do colaborador não pede mais `GET /api/teams/options` (some o 403 no console e a "Recusa por regra" na auditoria, RF77).
- Depois de salvar ou cancelar o nome da equipe, o foco volta ao lápis (UC28, RNF32).
- O `error_log` do Nginx deixou de registrar os avisos de `/api/`, que levavam token de convite ou de redefinição e o nome buscado (RNF30, RNF31). Conferido num container com a API fora do ar.
- A apresentação do login, os desenhos 3D e a saudação ganharam requisito (RNF36).

**Ficou em aberto** (antes no arquivo removido)

- Conferir com leitor de tela (FE-18, RNF14) e ver as telas novas: mesa e sala em pé com mais de 8 lugares, caixa de equipamentos, tipo de estação e cadeiras "a confirmar".
- Login sem botão de pausar a animação (WCAG 2.2.2).
- Capturas da área logada em `docs/preview/` ainda com o nome "Falqon".
- Aviso do `pg` sobre `client.query()` concorrente: vem de `@prisma/adapter-pg`, não do código do projeto. Rever antes de ir para o `pg` 9.
- Anonimização: escapam apelido, só o primeiro nome e grafia sem acento; um nome contido em outro ou usado como palavra comum também é trocado, sem volta. Com milhares de textos, pode passar do tempo da transação e falhar sem alterar nada.
- Reservas sem filtro só "até uma data".
- Sala de reunião de 12 lugares mostra "0 de 12" com uma reserva pendente. A sala é exclusiva (ADR 0016); falta a confirmação de que é o esperado.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `web/nginx.conf`, `ReservationsPage.tsx`, `ManagerTeamDetail.tsx`, `docs/requisitos.md`.

**Documentação** — requisitos, README, CHANGELOG, arquitetura, plano das pendências, roadmap da FE-17 e painel de PRs.

**Pendente** — a lista acima.

---

## 2026-12-10 — PR #76 de promoção para `main`

**O que foi feito** — a pedido da pessoa responsável, aberto o PR #76 de `develop` para `main` com a versão 1.0.0.

**Arquivos principais** — `markdown/pull-requests.md`.

**Documentação** — só o painel de PRs.

**Pendente** — merge pela pessoa responsável e a tag `v1.0.0`.

---

## 2026-12-10 — Revisão do PR #75 e merge em `develop`

**O que foi feito** — a revisão apontou uma senha de exemplo local em `.env.example` (`SEED_DEV_PASSWORD`), levada junto no commit; a linha voltou a ficar vazia. Merge com squash, para o valor não entrar no histórico de `develop`. Também: nome novo no `Makefile` e nos títulos do PREVIEW e DESTAQUES, ADR 0021 (fonte do título) e pendências da animação e das capturas.

**Decisões e ADRs** — ADR 0021.

**Arquivos principais** — `.env.example`, `docs/adr/0021-fonte-propria-no-titulo-sem-sessao.md`, `markdown/pendencias.md`, `markdown/pull-requests.md`.

**Documentação** — ADR nova, pendências, README, PREVIEW, DESTAQUES.

**Pendente** — merge do PR para `main` pela pessoa responsável e a tag `v1.0.0`.

---

## 2026-12-10 — PR #75 aberto para `develop`

**O que foi feito** — a pedido da pessoa responsável, a entrega da FE-29 e da versão 1.0.0 foi publicada no PR #75. O corpo do primeiro commit passou do limite do commitlint e foi recusado; a entrega inteira ficou no commit `chore(infra): versionar o app como 1.0.0`.

**Arquivos principais** — `markdown/pull-requests.md`.

**Documentação** — só o painel de PRs.

**Pendente** — revisão e merge.

---

## 2026-12-10 — Versão 1.0.0

**O que foi feito** — a pedido da pessoa responsável, o app foi versionado como 1.0.0 (raiz, `api/`, `web/`, `e2e/` e documentação da API) e ganhou um `CHANGELOG.md`.

**Decisões e ADRs** — versionamento semântico. A tag `v1.0.0` é criada no commit da `main`, depois do merge do PR de promoção.

**Arquivos principais** — `CHANGELOG.md`, `package.json` (os quatro), `api/src/app.docs.ts`, `README.md`.

**Documentação** — README com a versão.

**Pendente** — merge do PR para `main` pela pessoa responsável e a tag.

---

## 2026-12-10 — Título em maiúsculas no login e no "Esqueci minha senha"

**O que foi feito** — a pedido da pessoa responsável, o título dessas duas telas passou a maiúsculas na fonte Space Grotesk, hospedada no próprio app. A pessoa responsável dispensou os testes nesta alteração: `make check` e E2E não foram rodados.

**Decisões e ADRs** — dependência nova: `@fontsource-variable/space-grotesk`.

**Arquivos principais** — `web/src/features/auth/components/AuthCard.tsx`, `web/src/theme/typography.ts`, `web/src/index.css`, `web/package.json`.

**Documentação** — capturas das duas telas refeitas depois.

**Pendente** — nada: `make check` e E2E (22 testes) passaram no fechamento.

---

## 2026-12-10 — Nome "Falqon My Turn", ícone no título e painel até a borda

**O que foi feito** — a pedido da pessoa responsável: o produto passa a se chamar **Falqon My Turn** na interface, no título da aba, nos e-mails, na documentação da API, no `.env.example` e nos títulos do README e dos `CLAUDE.md`. As telas sem sessão ganharam o ícone ao lado do nome. No desktop, o painel do login e do "Esqueci minha senha" ocupa toda a altura e encosta na borda direita.

**Decisões e ADRs** — decisão de nome, sem ADR. Nomes internos (pacotes, contêineres, banco) não mudaram.

**Arquivos principais** — `AuthCard.tsx`, `ShowcasePanel.tsx`, `AppShell.tsx`, `web/index.html`, `api/src/modules/mail/mail.service.ts`, `api/src/app.docs.ts`, `.env.example`.

**Documentação** — título do README e dos `CLAUDE.md`; capturas do login e do "Esqueci minha senha". ADRs, histórico antigo e demais `docs/` seguem citando "Falqon".

**Pendente** — as outras capturas de `docs/preview/` ainda mostram o nome antigo; aprovação do visual; commit e PR.

---

## 2026-12-10 — FE-29: painel de segurança em "Esqueci minha senha" (UC24, RNF33)

**O que foi feito** — a pedido da pessoa responsável, a tela ganhou o mesmo layout do login, com um cadeado e uma chave em 3D flutuando (parados para quem pede redução de movimento). A moldura do painel virou um componente compartilhado entre as duas telas.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `web/src/features/auth/components/SecurityShowcase.tsx`, `ShowcasePanel.tsx`, `ForgotPasswordForm.tsx`, `LoginShowcase.tsx`, `docs/preview/02-esqueci-senha.png`.

**Documentação** — card e roadmap da FE-29 e captura da tela; nada mais precisou mudar.

**Pendente** — aprovação do visual; commit e PR.

---

## 2026-12-10 — FE-29: login com apresentação animada das categorias (RNF33)

**O que foi feito** — a pedido da pessoa responsável, o login ganhou um painel que alterna os desenhos em 3D das categorias, com legenda e seletores. No desktop o formulário fica à esquerda e o painel à direita; no celular o painel fica abaixo. A troca automática para ao escolher uma categoria e não acontece para quem pede redução de movimento. As outras telas sem sessão não mudaram.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `web/src/features/auth/components/LoginShowcase.tsx`, `AuthCard.tsx`, `LoginForm.tsx`, `web/src/index.css`, `docs/preview/01-login.png`, `tasks/ui/FE-29-login-animado/`.

**Documentação** — card e roadmap da FE-29, `tasks/README.md`, roadmap geral (10.6) e captura do login; nada mais precisou mudar.

**Pendente** — aprovação do visual pela pessoa responsável; commit e PR.

---

## 2026-12-10 — README com as imagens separadas por perfil

**O que foi feito** — a pedido da pessoa responsável, a seção "O sistema em imagens" do README foi separada em colaborador, gerente e administrador, com seis imagens em cada. Colaborador e gerente estão completos. Para o gerente, foram capturadas duas telas novas: reservas da equipe (20) e detalhe da equipe (21). O administrador ainda não tem as seis capturas; falta a senha de teste atual do admin.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `README.md`, `docs/preview/PREVIEW.md`, `docs/preview/20-reservas-da-equipe.png`, `docs/preview/21-detalhe-equipe.png`.

**Documentação** — README e PREVIEW alinhados à nova divisão por perfil.

**Ajuste** — no bloco do colaborador, "Alterar reserva" saiu do README e entrou "Nova reserva" (`06-nova-reserva.png`, categorias com os desenhos grandes). A alteração segue no PREVIEW.

**Pendências** — saiu a pendência das capturas do administrador.

**Admin** — capturas feitas com login de admin de teste: recursos (15), configurações (16), auditoria filtrada por ação de usuário (17), usuários (22), equipes (23) e veículos (24). A tela de pendências do admin saiu da lista por estar vazia ("Nada para aprovar").

**Pendente** — nada no bloco do administrador.

## 2026-12-10 — Celular conferido e INF-06 (Cloudflare) finalizada

**O que foi feito** — a pedido da pessoa responsável: a conferência em celular real (320 a 414 px) está ok, e a publicação no Cloudflare Pages (INF-06, roadmap 8.6) está finalizada. Saíram do README e de `pendencias.md` como pendência; FE-16 foi para "feito".

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `README.md`, `markdown/pendencias.md`, `markdown/roadmap.md`, `tasks/README.md`, `tasks/infra/INF-06-publicacao-cloudflare/roadmap.md`, `tasks/ui/FE-16-responsividade/roadmap.md`.

**Documentação** — README: a frase de estado agora cita só a conferência com leitor de tela (9.3).

**Pendente** — conferência com leitor de tela (9.3); capturas 15 a 17 (admin), com senha de teste atual do admin.

## 2026-12-10 — Capturas atualizadas e validação dos fluxos (colaborador e gerente)

**O que foi feito** — a pedido da pessoa responsável, os fluxos foram percorridos no navegador com colaborador e gerente, e as capturas de `docs/preview/` foram refeitas sobre a versão atual: 01 a 14, 04b, 06b a 06e, 18 e 19, em PNG, 1440x900 (06d e 06e: 1440x1000) e celular 390x844 com escala 2. Validado: login, início, catálogo, agenda do recurso, nova reserva em sala com mapa (reserva criada, vai para aprovação), conflito de horário da mesma pessoa (recusado com a mensagem do catálogo), alterar reserva, aceitar e recusar pendência pelo gerente, notificações e perfil. O administrador não foi validado nem capturado: o login de teste falhou, porque a senha exibida por `make get-account` já foi trocada. Achados em `pendencias.md`.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `docs/preview/*.png`, `docs/preview/PREVIEW.md`, `docs/preview/DESTAQUES.md`, `README.md`, `markdown/pendencias.md`.

**Documentação** — README (ressalva das capturas removida), PREVIEW reordenado pelo fluxo, com seção do administrador pendente, DESTAQUES com seis telas.

**PR** — [#74](https://github.com/MaiconBruno/my-turn/pull/74), mergeado em `develop` a pedido da pessoa responsável.

**Admin** — login feito pelo navegador da aplicação; validados `/recursos`, `/usuarios`, `/configuracoes` e `/auditoria` (texto e telas). A auditoria mostrou que cada 403 de `/api/teams/options` vira registro "Recusa por regra".

**Pendente** — capturas 15, 16 e 17 (admin) e validação do administrador; confirmar o mapa com reserva pendente; 403 de `/api/teams/options` em `/reservas` do colaborador; `make test-e2e` passou: 22 testes, sem falhas.

## 2026-12-10 — ADR 0014 aceita e PR #73 em `develop`

**O que foi feito** — a pedido da pessoa responsável: a ADR 0014 passou de "proposta" para "aceita", e o PR #73 foi mergeado em `develop`.

**Decisões e ADRs** — ADR 0014 aceita.

**Arquivos principais** — `docs/adr/0014-ambiente-proprio-para-o-e2e.md`, `docs/adr/README.md`.

**Documentação** — a ADR, o índice, `pendencias.md` e o controle de PRs.

**Pendente** — capturas de tela novas para o README; validação para promover `develop` para `main`.

## 2026-12-10 — Documentação central atualizada

**O que foi feito** — a pedido da pessoa responsável, a documentação foi conferida com o código: README (estado das fases, listas e mapa, comandos, portas do E2E, subida sem `make migrate`, contagem de requisitos), arquitetura (pastas e rotas), versão da modelagem, glossário, tela de equipes no UC25, rotas e pastas nos `CLAUDE.md` de `web/` e `api/`, e limites conhecidos em `pendencias.md`.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `README.md`, `docs/`, `web/CLAUDE.md`, `api/CLAUDE.md`.

**Documentação** — é a própria entrega. `CLAUDE.md` da raiz, requisitos, fluxos, matriz e códigos de erro não precisaram mudar.

**Revisão do PR #73** — por subagente, sem bloqueios; corrigidos a ordem para preencher `SEED_DEV_PASSWORD`, o que faltava nas árvores e comandos da arquitetura, a descrição de `docker/` e dois detalhes do glossário e do `api/CLAUDE.md`.

**Pendente** — merge do PR #73; capturas de tela novas para o README; ADR 0014 ainda como "proposta".

## 2026-12-10 — Revisão e merge do PR #72 (UC26, RF56)

**O que foi feito** — revisão por subagente. Corrigido o achado importante: "Enviar pedido" agora avisa "Pedido enviado.". PR #72 registrado como mergeado em `develop`.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `ManagerTeamDetail.tsx`, `pull-requests.md`.

**Documentação** — nada mais precisou mudar.

**Pendente** — achados menores da revisão: requisitos e casos de uso não descrevem a lista e o detalhe de equipes, a saudação e os desenhos 3D; o filtro de período não permite filtrar só "até"; o `error_log` do Nginx não mascara o nome buscado quando a API está fora; o foco do teclado não volta ao lápis depois de editar o nome da equipe.

## 2026-12-10 — Desenho 3D nos cartões de equipe (UC25, RF16)

**O que foi feito** — a pedido da pessoa responsável: nos cartões de `/equipes`, o ícone de linha de grupo deu lugar a um desenho 3D em SVG, no mesmo estilo dos de categoria, com 40 px.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `TeamArt.tsx`, `ManagerTeamsPage.tsx`, `CategoryArt.tsx` (exporta o sólido usado nos desenhos).

**Documentação** — nada mais precisou mudar.

**Pendente** — revisão e merge do PR #72.

## 2026-12-10 — Ícones menores em /recursos (RF16)

**O que foi feito** — a pedido da pessoa responsável: em `/recursos`, os desenhos 3D dos cartões de categoria e dos cartões de recurso passaram a ter 40 px de largura. As outras telas não mudaram.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `CategoryIcon.tsx`, `CategoryCards.tsx`, `ResourceBrowser.tsx`, `ResourceCard.tsx`.

**Documentação** — nada mais precisou mudar.

**Pendente** — revisão e merge do PR #72.

## 2026-12-10 — Saudação e marca no menu, desenhos 3D maiores (RF16, RNF14)

**O que foi feito** — a pedido da pessoa responsável: o menu lateral mostra "Olá, {nome}" e a marca (o ícone da aba) ao lado de "Falqon"; os desenhos 3D das categorias ficaram maiores e centralizados. Dentro dos botões eles saíam com 16 px, pelo estilo do Shadcn; corrigido.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `AppShell.tsx`, `CategoryArt.tsx`, `CategoryIcon.tsx`.

**Documentação** — nada mais precisou mudar.

**Pendente** — merge do PR #72.

## 2026-12-10 — Lápis no nome da equipe, ícone nos cartões e miniaturas 3D (UC25, RF16)

**O que foi feito** — a pedido da pessoa responsável: na tela do gerente, "Nova equipe" vem primeiro; o nome da equipe é editado por um lápis ao lado do título, e o cartão "Dados da equipe" saiu; os cartões de equipe têm ícone de grupo; os desenhos 3D das categorias substituem os ícones de linha no catálogo, na nova reserva, nas listas de reservas e na alteração.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `ManagerTeamDetail.tsx`, `ManagerTeamsPage.tsx`, `CategoryIcon.tsx`, `CategoryCards.tsx`.

**Documentação** — nada mais precisou mudar.

**Pendente** — merge do PR #72.

## 2026-12-10 — Equipes do gerente: lista em cartões e detalhe por equipe (UC25, UC26, UC28)

**O que foi feito** — a pedido da pessoa responsável, a tela de equipes do gerente lista as equipes como cartões; ao clicar, abre o detalhe, com os blocos "Colaboradores", "Gerentes" (com passar ou integrar) e "Dados da equipe", e rótulos curtos. A equipe aberta fica na URL. A tela do admin não mudou.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `ManagerTeamsPage.tsx`, `ManagerTeamDetail.tsx` (substitui `ManagerTeamCard.tsx`), rota `equipes`, testes de componente e E2E.

**Documentação** — nada mais precisou mudar.

**Pendente** — merge do PR #72.

## 2026-12-10 — Cursor de mão no que é clicável (RNF14)

**O que foi feito** — a pedido da pessoa responsável, links, botões e caixas de seleção habilitados mostram o cursor `pointer`. Desabilitados ficam com o cursor padrão. Só lint.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `web/src/index.css`.

**Documentação** — nada mais precisou mudar.

**Pendente** — merge do PR #72.

## 2026-12-10 — Rótulos de adicionar pessoa sem negrito (RNF14)

**O que foi feito** — a pessoa responsável pediu para tirar o negrito dos rótulos "Adicionar gerente" e "Adicionar ou mover colaborador" nos cartões de equipe. A primeira leitura tirou o dos títulos; isso foi desfeito e os títulos seguem com negrito. Os rótulos usam o peso leve (`font-light`), por `labelClassName` no `SelectField`. Só lint.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `TeamCard.tsx`, `ManagerTeamCard.tsx`.

**Documentação** — nada mais precisou mudar.

**Pendente** — merge do PR #72.

## 2026-12-10 — Espaçamento dos campos em Equipes (RNF14)

**O que foi feito** — a pedido da pessoa responsável, em `/equipes` os campos ficam a 30 px um do outro, também lado a lado, e os blocos dentro do cartão de equipe usam o mesmo espaço. Só lint e os testes de equipes.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `web/src/features/teams/components/`.

**Documentação** — nada mais precisou mudar.

**Pendente** — merge do PR #72.

## 2026-12-10 — Desenho 3D da categoria no cadastro de recurso (RF16, RNF14)

**O que foi feito** — a pedido da pessoa responsável, o cadastro de recurso mostra à direita, em 40% do cartão, uma ilustração isométrica em SVG que muda com a categoria (sala, estação, veículo e caixa de equipamentos). No celular ela não aparece. Só lint e tipos, sem suíte. Em veículo, placa, modelo e capacidade ficam lado a lado. Os quatro desenhos têm a mesma altura e tamanho.

**Decisões e ADRs** — nenhuma. Os ícones pequenos das categorias seguem os mesmos.

**Arquivos principais** — `CategoryArt.tsx`, `ResourceForm.tsx`.

**Documentação** — nada mais precisou mudar.

**Pendente** — merge do PR #72.

## 2026-12-10 — 30 px entre os campos nas demais telas (RNF14)

**O que foi feito** — a pedido da pessoa responsável, o espaço vertical de 30 px entre campos, já usado nos filtros de Reservas e Pendências, passou aos formulários das outras telas (acesso, perfil, usuários, equipes, recursos, reserva, auditoria e configurações). Só classes de espaçamento; só o lint, sem suíte.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — os formulários em `web/src/features/`.

**Documentação** — nada mais precisou mudar.

**Pendente** — merge do PR #72.

## 2026-12-10 — Filtros em coluna (60%) e calendário à direita (40%) (RF90)

**O que foi feito** — a pedido da pessoa responsável, nos filtros de Reservas e Pendências os campos ficam um embaixo do outro, em 60% do cartão, à esquerda, e o calendário ocupa os 40% da direita (ajustado de 50/50 a pedido), com 30 px entre um campo e outro. No celular, o calendário vem abaixo dos campos. Sem testes novos nem execução da suíte, também a pedido; só o lint.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `ReservationFilters.tsx`.

**Documentação** — nada mais precisou mudar.

**Pendente** — merge do PR #72.

## 2026-12-10 — Pequenos ajustes de tela: Excluir, busca por nome, calendário visível e cadastro de recurso (RF16, RF50, RF81, RF90, RF91)

**O que foi feito** — a pedido da pessoa responsável: em Usuários e nas mensagens, "anonimizar" aparece como "Excluir" (só o texto; o comportamento é o mesmo); o campo de nível se chama "Nível de acesso"; a lista de usuários ganhou busca por nome ao lado do filtro de equipe; as datas dos filtros de Pendências e Reservas e da alteração de reserva usam o calendário sempre visível; o cadastro de recurso mostra o ícone da categoria escolhida. O `DateField` saiu. O log do Nginx mascara o nome buscado.

**Decisões e ADRs** — nenhuma ADR nova. Nos filtros, um único calendário de intervalo substitui "De" e "Até" (escolha da pessoa responsável). A busca não ignora acentos.

**Arquivos principais** — `ReservationFilters.tsx`, `PeriodFields.tsx`, `UsersPage.tsx`, `ResourceForm.tsx`, `users.service.ts`, `web/nginx.conf`.

**Documentação** — RF50, RF81, RF90, glossário, códigos de erro, roadmap do R.10.

**Revisão do PR #72** — corrigidos: a busca não apaga o que se digita durante a navegação nem enche o histórico; o calendário de intervalo acompanha a URL; erro de data volta a receber o foco; dica de como trocar o período; teste da máscara do Nginx; casos de uso e arquitetura. O `Calendar` gerado pelo Shadcn se recria a cada renderização (anterior a este PR): ficou como está.

**Pendente** — merge do PR #72.

## 2026-12-10 — PR #71 em `develop`

**O que foi feito** — a pedido da pessoa responsável, que informou ter revisado e testado, as entregas da fase 10 e o ajuste do cancelamento entraram em `develop`.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Documentação** — só o controle de PRs.

**Pendente** — validação para promover `develop` para `main`.

## 2026-12-10 — Detalhe da reserva: cancelar no topo (UC18)

**O que foi feito** — pedido da pessoa responsável: saiu o cartão "Cancelamento"; o botão "Cancelar reserva" fica à direita do cartão do topo, com o resumo. O motivo e a confirmação abrem no mesmo cartão.

**Arquivos principais** — `web/src/features/reservations/components/ReservationPage.tsx`.

**Documentação** — nada mais mudou.

## 2026-12-10 — Listas paginadas, filtros de reservas, calendário e ajustes de tela (RF90, RF91, RNF35)

**O que foi feito** — pedido da pessoa responsável. Todas as listas visíveis passam a vir paginadas da API, em páginas de 10; reservas e pendências ganham filtros; equipamento e veículo são reservados no calendário, como as salas; a aba Equipes vira lista com detalhe; sino e ícone de equipamentos no padrão dos demais; ícone no botão "Sair".

**Decisões e ADRs** — ADR 0020 (calendário para equipamento e veículo). Seletores, agenda, calendário e confirmação de impacto continuam completos, por rotas `…/options` quando preciso. As rotas de lista mudaram de formato (`{ items, total, page, pageSize }`) e `/pending` virou três rotas. A caixa de brinquedos do RF88 foi trocada por um ícone no padrão das outras categorias.

**Arquivos principais** — `api/src/common/pagination/`, `reservations/queries/filters.ts`, `web/src/components/shared/Pager.tsx`, `QueryList.tsx`, `agenda/AgendaRangeCalendar.tsx`, `PeriodBooking.tsx`, `TeamsPage.tsx`, `test/integration/lists.spec.ts`.

**Documentação** — requisitos, ADR 0020, arquitetura, casos de uso, glossário, `web/CLAUDE.md`, skill `nova-tela-web`, cards e roadmaps da fase 10.

**Pendente** — nada; entrou em `develop` pelo PR #71.

## 2026-12-10 — PRs #66 a #70 em `develop`

**O que foi feito** — a pedido da pessoa responsável, os PRs empilhados entraram em `develop`, em ordem: #66, #67, #68, #69 e #70. Antes, o E2E passou no topo da pilha (22/22). O ambiente local foi zerado e reconstruído para teste, com os dados de exemplo.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`, `markdown/pendencias.md`.

**Documentação** — só o controle de PRs e as pendências; nada mais mudou.

**Pendente** — validação da pessoa responsável para promover `develop` para `main`; itens de `pendencias.md`.

## 2026-12-10 — Decisões sobre as pendências: mesa em pé, caixa de equipamentos e nome nos motivos (RF81, RF86, RF88, RNF14)

**O que foi feito** — decisões da pessoa responsável: com mais de 8 lugares, a mesa compartilhada e a sala de reunião são desenhadas na vertical; as unidades livres seguem aparecendo depois do período; a categoria "Equipamentos" ganhou uma caixa de brinquedos em SVG; a anonimização passa a apagar nome e e-mail também dos motivos, avisos e auditoria. A INF-07 (gravação de tela e link do repositório) saiu do projeto: não é instrução dele.

**Decisões e ADRs** — nenhuma ADR nova; o motivo segue a ADR 0007. Só o trecho com o dado pessoal muda, nenhum registro é removido. A vertical vale para qualquer tela.

**Arquivos principais** — `users/forget-reasons.ts`, `SpaceMap.tsx`, `ToyBoxIcon.tsx`, `CategoryIcon.tsx`, `markdown/pendencias.md`.

**Documentação** — RF81, RF86, casos de uso 3.9, cards e roadmaps da FE-18 e FE-21, `tasks/README.md`, `README.md`, `plano-pendencias.md`.

**Revisão do PR #70** — corrigidos o notebook espelhado e fora do tampo na planta em pé, a troca de nome que cortava outra palavra ou o e-mail de outra pessoa (inclusive nos avisos já existentes, `common/privacy/redact-name.ts`) e o roadmap da FE-18. Limites restantes em `pendencias.md`.

**Pendente** — merge do PR #70, empilhado sobre o #69.

---

## 2026-12-10 — Fechamento das fases 8 e 9, telas em 320 px e pendências (RNF14, RNF16, RNF20)

**O que foi feito** — E2E novo que confere a largura de 320 px; ele achou e foram corrigidos o e-mail longo que alargava Usuários, convites e equipe, e o calendário da nova reserva que passava do cartão. Corrigida uma corrida no E2E do reenvio de convite (UC31). Textos de notificação conferidos (FE-17). FE-17, FE-23, R.10, FE-22 e FE-24 marcadas como feitas (a FE-21 aguarda decisão); painel de PRs antigo atualizado.

**Decisões e ADRs** — nenhuma. As que dependem da pessoa responsável estão em `markdown/pendencias.md`.

**Arquivos principais** — `markdown/pendencias.md`, `e2e/tests/responsive.spec.ts`, `UsersPage.tsx`, `Invitations.tsx`, `ManagerTeamCard.tsx`, `MapBooking.tsx`.

**Documentação** — `README.md` (estado atual), roadmaps, `tasks/README.md` e `pull-requests.md`. `docs/` e `CLAUDE.md` não precisaram mudar.

**Revisão do PR #69** — por subagente; o E2E de 320 px passa a criar os próprios dados e a ver telas do gerente, e achou um defeito real: opção longa alargava o campo de seleção e cobria o botão "Pedir transferência" no celular (corrigido em `SelectField` e `Field`); FE-21 voltou para "em revisão".

**Pendente** — merge dos PRs #66 a #69, em ordem; FE-16 (celular real) e FE-18 (leitor de tela).

---

## 2026-12-10 — FE-24: E2E dos mapas e listas de reserva (UC10, UC13, UC14, ADR 0009)

**O que foi feito** — um percurso de ponta a ponta, em desktop e celular: o admin cadastra mesa compartilhada, sala individual, sala de reunião, equipamento e veículo, e uma pessoa reserva cada um. `pickDate` passa a esperar o calendário fechar, o que falhava no celular com dois campos de data seguidos.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `e2e/tests/maps.spec.ts`, `e2e/tests/steps.ts`.

**Documentação** — roadmaps da FE-24.

**Revisão do PR #68** — por subagente; o percurso passa a conferir a unidade e o veículo já reservados no mesmo período.

**Pendente** — merge; empilhado sobre o #67 e o #66.

---

## 2026-12-10 — FE-21 e FE-22: periféricos e veículos na nova reserva (UC13, UC14, RF88, RF89)

**O que foi feito** — a lista de veículos mostra modelo e placa; a de equipamentos já mostrava as unidades. Escolhido o período, a tela diz quantas unidades estão livres ou se o veículo já está reservado (leitura da agenda; a API segue decidindo e o pedido não é bloqueado). Categoria sem recurso avisa que está vazia.

**Decisões e ADRs** — sem ADR. A "caixa" é o cartão da categoria "Equipamentos"; a disponibilidade aparece por período, e não na lista, porque sem período não há número certo. A conferir pela pessoa responsável.

**Arquivos principais** — `PeriodAvailability.tsx`, `NewReservationForm.tsx`, `NewReservationPage.tsx`, `features/resources/details.ts`.

**Documentação** — RF88, RF89, UC13 e roadmaps das FE-21 e FE-22.

**Revisão do PR #67** — por subagente, sem bloqueios; a leitura de livres passa a ser refeita após recusa, some em dia passado e durante o envio, e é anunciada ao leitor de tela.

**Pendente** — E2E de equipamento e veículo (FE-24). O PR #66 ficou sem merge (recusado pelo modo automático); este é empilhado sobre ele.

---

## 2026-12-10 — FE-20: cadeiras da sala de reunião acompanham os participantes (UC14, UC15, RF32, RF86)

**O que foi feito** — na sala de reunião livre, o mapa mostra o dono (a própria pessoa ou o "em nome de") e os participantes escolhidos ocupando as cadeiras, com o estado "Nesta reserva, a confirmar" em texto e na legenda. O total de cadeiras segue sendo a capacidade. Só tela; nenhuma regra nem chamada nova.

**Decisões e ADRs** — o card falava em "slots que aparecem"; como o desenho já tem uma cadeira por lugar (FE-18), elas passam a ser preenchidas, sem surgir nem sumir.

**Arquivos principais** — `SpaceMap.tsx`, `ResourceSpaceMap.tsx` e testes.

**Documentação** — RF86 e roadmaps da FE-20.

**Revisão do PR #66** — por subagente; corrigido o caso em que a mesma pessoa, escolhida como dona e participante, ocupava duas cadeiras; a linha de lugares livres passa a ser anunciada.

**Pendente** — nada.

---

## 2026-12-10 — FE-19: mesa compartilhada criada pela tela (UC10, UC13, RF87)

**O que foi feito** — no cadastro de recurso, estação de trabalho ganhou "Tipo de estação" (individual ou mesa compartilhada) e, na mesa, "Lugares" (mínimo 2); o tipo não muda na edição. A agenda do recurso mostra os lugares livres da mesa. E2E novo do cadastro à reserva no mapa.

**Decisões e ADRs** — nenhuma ADR nova. O lugar não é clicável (ADR 0018).

**Arquivos principais** — `ResourceForm.tsx`, `features/resources/schemas.ts`, `ResourceAgendaPage.tsx`, `e2e/tests/maps.spec.ts`.

**Documentação** — RF86, RF87, seção 9 de `codigos-de-erro.md`, card e roadmaps da FE-19.

**Revisão do PR #65** — por subagente, sem bloqueios; corrigidos o teste dos lugares livres, a mensagem de mínimo da mesa, o teste de mesa vazia e dois trechos de documentação.

**Pendente** — nada.

---

## 2026-12-10 — Promoção de develop para main (PR #63)

**O que foi feito** — a pedido da pessoa responsável: validada a `develop` (`make check` e `make test-e2e` passaram) e aberto o PR #63 para `main`, com os PRs #41 a #62.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Documentação** — só o controle de PRs; o resto não precisou mudar.

**Pendente** — revisão e merge do #63.

## 2026-12-10 — Preview visual das telas para o README

**O que foi feito** — a pedido da pessoa responsável: capturas das telas do ambiente de desenvolvimento, com dados de teste, em `docs/preview/`. `PREVIEW.md` traz o percurso em ordem de fluxo e `DESTAQUES.md` só as telas selecionadas.

**Decisões e ADRs** — o preview entrou no `README.md`, logo após a apresentação, a pedido da pessoa responsável. Nenhuma ADR.

**Arquivos principais** — `docs/preview/PREVIEW.md`, `docs/preview/DESTAQUES.md` e as imagens.

**Documentação** — `README.md` (seção "O sistema em imagens").

**Pendente** — telas de admin (a conta local exige troca de senha); dados de exemplo no mapa, na agenda e nas pendências.

## 2026-12-10 — Alterar reserva muda só o período (UC17, RF35)

**O que foi feito** — a pedido da pessoa responsável: em "Alterar reserva" saiu a lista de categorias e recursos e o campo de unidades; ficam o cartão do recurso reservado, o período e "Salvar alteração". Vale para todos os papéis. O cancelamento e o bloco de participantes não mudaram.

**Decisões e ADRs** — pela tela, recurso e unidades não se alteram; a API continua aceitando (RF35). Nenhuma ADR nova.

**Arquivos principais** — `ChangeReservationForm.tsx`, `ReservationPage.tsx` e teste.

**Documentação** — RF35, UC17 e roadmaps da FE-10 e FE-11; os demais não precisaram mudar.

**Revisão do PR #61** — por subagente, sem bloqueios; acrescentados o teste de alteração por dia e a categoria em texto no cartão sem dados.

**Pendente** — nada.

---

## 2026-12-10 — Tela de perfil redesenhada (UC33, RF66, RNF14)

**O que foi feito** — a pedido da pessoa responsável: cartão "Conta" com iniciais, nome, nível, e-mail e equipe; "Nome" e "Senha" lado a lado no desktop. Só aparência, igual para todos os papéis; campos, regras e chamadas não mudaram.

**Decisões e ADRs** — nenhuma ADR nova.

**Arquivos principais** — `ProfilePage.tsx`, `lib/initials.ts` (saiu do `SpaceMap.tsx`); `collaborator.spec.ts` (o passo do UC17 passou a esperar o detalhe abrir, que falhava de forma intermitente).

**Documentação** — histórico e `pull-requests.md`; nada mais precisou mudar.

**Revisão do PR #60** — por subagente, sem bloqueios; corrigidos o nome sem espaços que estourava a tela, a quebra no meio da palavra, os testes do cartão e o roadmap da R.6.

**Pendente** — a equipe aparece só com o ícone, sem rótulo visível; o selo de nível usa a exceção de contraste do tema.

---

## 2026-12-10 — Conta bloqueada consulta só a agenda (ADR 0019, RF80)

**O que foi feito** — decisão da pessoa responsável: a conta bloqueada não precisa ver o mapa de ocupação; a agenda do recurso basta. Só registro, sem mudança de código.

**Decisões e ADRs** — consequência acrescentada à ADR 0019.

**Arquivos principais** — `docs/adr/0019-nova-reserva-no-mapa-e-catalogo-sem-passos.md`.

**Documentação** — a ADR 0019; nada mais precisou mudar.

**Pendente** — o trecho do mapa para conta bloqueada segue no código, sem ser alcançado.

---

## 2026-12-10 — Reserva no mapa em "Nova reserva", agenda só consulta e lista em cartões (ADR 0019)

**O que foi feito** — a pedido da pessoa responsável: "minhas reservas" e "reservas da equipe" em cartões compactos, clicáveis por inteiro (UC20, UC21); a reserva de sala e estação no mapa passou para `/reservas/nova`, sem a agenda (UC14, RF86); `/recursos/$id` mostra só a agenda (UC13, RF22) e o catálogo não tem passos; popup de confirmação antes de reservar pelo mapa. `make check` e `make test-e2e` (desktop e celular) passaram.

**Decisões e ADRs** — **ADR 0019** (aceita pela pessoa responsável): substitui da 0018 o lugar da reserva no mapa.

**Arquivos principais** — `MapBooking.tsx`, `ResourceAgendaPage.tsx`, `NewReservationPage.tsx`, `ResourceSpaceMap.tsx`, `ReservationsPage.tsx`, `QueryList.tsx`, `CatalogPage.tsx`, `collaborator.spec.ts`.

**Documentação** — ADR 0019, 0018 e índice; requisitos (RF86); casos de uso (UC13); roadmaps de FE-11, FE-18 e FE-23; `tasks/README.md`. `README.md` e os `CLAUDE.md` não precisaram mudar.

**Revisão do PR #59** — por subagente, sem bloqueios; corrigidos os cards de FE-18, FE-20 e FE-23 e repostos os testes de limite de participantes e das mensagens de horário.

**Pendente** — conta bloqueada não vê mais o mapa de ocupação (só a agenda), a confirmar; código do mapa para bloqueado e inativo ficou inalcançável; leitor de tela no popup e nos cartões.

---

## 2026-12-09 — FE-23: passos centralizados com voltar e "Reservar" no cabeçalho (RNF14)

**O que foi feito** — a pedido da pessoa responsável: a linha de passos ficou centralizada e todo passo depois do primeiro tem um botão para voltar um ("Voltar às categorias", "Voltar aos recursos", "Voltar à data e horário"; na sala e na estação, voltar do passo 4 limpa o horário). Os botões "Trocar recurso" e "Voltar" da nova reserva saíram, substituídos por esse. Na tela de veículo e equipamento, "Reservar" foi para o cabeçalho do cartão "Escolher data", à direita do título. PR #58 aberto e registrado em `pull-requests.md`.

**Decisões e ADRs** — nenhuma ADR nova.

**Arquivos principais** — `Steps.tsx`, `BentoCard.tsx`, `ResourceAgendaPage.tsx`, `NewReservationForm.tsx`, `NewReservationPage.tsx`, `CatalogPage.tsx` e testes.

**Documentação** — histórico e `pull-requests.md`; nada mais precisou mudar.

**Pendente** — revisão do PR #58, E2E dos passos no celular (FE-23) e leitor de tela.

---

## 2026-12-09 — FE-23: mesma disposição das salas nos outros fluxos (UC13, UC14, RNF14)

**O que foi feito** — a pedido da pessoa responsável: na tela de veículo e de equipamento, o recurso fica à esquerda (40%) e o calendário à direita (60%), com "Reservar" abaixo do calendário (saiu do cartão do recurso). Na nova reserva, passos 3 e 4, o recurso fica num cartão à esquerda (com "Trocar recurso" no passo 3) e data, horário ou confirmação à direita, com o botão embaixo, centralizado. Sala e estação não mudaram; no celular as colunas empilham, o recurso primeiro.

**Decisões e ADRs** — nenhuma ADR nova.

**Arquivos principais** — `ResourceAgendaPage.tsx`, `NewReservationForm.tsx`.

**Documentação** — só este histórico; nada mais precisou mudar.

**Pendente** — na nova reserva a data segue num campo que abre o calendário; commit e PR desta branch.

---

## 2026-12-09 — FE-23: linha de progresso, tela sem pulo ao filtrar, carregamento e erros (RNF16, UC13)

**O que foi feito** — a pedido da pessoa responsável: os passos viraram uma linha de progresso que se preenche, com os concluídos marcados. Corrigido o pulo ao clicar no calendário e nos filtros: a navegação por filtro não volta mais ao topo (`resetScroll: false`) e a agenda mantém o período anterior, esmaecido, enquanto o novo chega (`placeholderData`), sem sumir com os cartões. Carregamento com esqueleto num componente só (`Loading`), nas telas e dentro dos cartões. Error boundary por cartão (`ErrorBoundary`, dentro do `BentoCard`) e por rota (`defaultErrorComponent`), com a mensagem `INTERNAL_ERROR` do catálogo e "Tentar novamente"; nenhum log novo. E2E: o passo de cancelamento espera o aviso sair, porque no celular ele cobria o botão.

**Decisões e ADRs** — nenhuma ADR nova.

**Arquivos principais** — `Steps.tsx`, `Loading.tsx`, `ErrorBoundary.tsx`, `ErrorFallback.tsx`, `RouteFallback.tsx` e testes, `router.tsx`, `BentoCard.tsx`, `QueryList.tsx`, `features/reservations/queries.ts`, rotas com filtro, `e2e/tests/collaborator.spec.ts`.

**Documentação** — só este histórico; `README.md`, `CLAUDE.md`, `docs/` e roadmaps não precisaram mudar (o FE-23 segue em revisão).

**Pendente** — E2E próprio no celular para os passos (FE-23), leitor de tela, commit e PR desta branch.

---

## 2026-12-09 — FE-23: categorias, recursos e passos do início ao fim (UC13, UC14, UC17, RF21)

**O que foi feito** — a pedido da pessoa responsável (cartões em grade em todas as listas de recursos; depois, cartões de categoria com passos até o fim). Em `/recursos` (catálogo e administrador) e em `/reservas/nova`, primeiro aparecem os cartões de categoria com a quantidade de recursos; ao clicar, os recursos dela em cartões, com "Voltar às categorias". A categoria fica na URL (`categoria`) e substitui o campo "Filtrar por categoria". Passos visíveis: Categoria, Recurso, Data e horário, Confirmar (`components/shared/Steps.tsx`), no catálogo, na nova reserva e na tela do recurso (onde o mapa com período marca o passo 4). A nova reserva é um formulário só em duas etapas (data e horário; confirmação com resumo, participantes e "em nome de"), para os valores e a chave do pedido (RNF07) sobreviverem ao "Voltar". Na alteração de reserva, o campo "Recurso" virou cartões agrupados por categoria. Resumo do recurso saiu para `ResourceSummary.tsx`, com singular corrigido ("Até 1 pessoa"). PR #57 mergeado, registrado em `pull-requests.md`.

**Decisões e ADRs** — nenhuma ADR nova; só tela, sem regra nem chamada nova à API.

**Arquivos principais** — `CategoryCards.tsx`, `ResourceBrowser.tsx`, `ResourcePicker.tsx`, `ResourceCard.tsx`, `Steps.tsx`, `NewReservationPage.tsx`, `NewReservationForm.tsx`, rotas de `/recursos` e `/reservas/nova`; `CategoryFilter.tsx` removido. Testes de componente e E2E ajustados.

**Documentação** — cards e roadmaps do FE-23 e FE-07, `markdown/roadmap.md` (9.8) e `pull-requests.md`. `README.md`, `CLAUDE.md`, `docs/` e ADRs não precisaram mudar.

**Pendente** — E2E no celular (FE-23), leitor de tela, commit e PR desta branch.

---

## 2026-12-09 — FE-18: calendário e recurso ao lado do mapa, e horários da agenda mais legíveis (RF22, RF86)

**O que foi feito** — a pedido da pessoa responsável, para caber mais sem rolar: à esquerda (40%), o cartão do recurso e, embaixo, o cartão "Escolher data" com o calendário ocupando a largura do cartão (células mais baixas) e, na sala e na estação, o início e o fim abaixo dele; à direita (60%), só o mapa da sala. As duas colunas terminam na mesma altura (o cartão do calendário estica e o mapa fica centralizado no dele), sem vão. No celular vêm o recurso, a data e o horário, e depois o mapa. (A disposição foi acertada com a pessoa responsável em três rodadas no mesmo dia.) O cartão do recurso ficou melhor: selo do tipo (e "Inativo"), local, capacidade (lugares na mesa, pessoas na sala), modelo, placa e unidades com ícone, e a descrição. Na agenda (`components/shared/agenda/Agenda.tsx`, vale também para a vitrine `/componentes`): no mês, o horário fica em cima e quem reservou embaixo (lado a lado, a célula estreita deixava o nome com largura zero e só o horário aparecia); na semana e no dia, cada ocupação é uma faixa translúcida com barra à esquerda e o horário em negrito, com as linhas das horas aparecendo por trás para mostrar de onde a onde vai; com detalhes, cor da marca, e só "ocupado" (RF40), cinza.

**Decisões e ADRs** — pedidos de layout da pessoa responsável; nenhuma ADR nova; na 0018, "no cartão do recurso" virou "abaixo do calendário".

**Arquivos principais** — `ResourceAgendaPage.tsx` (`ResourceSummary` e o layout), `components/shared/agenda/Agenda.tsx`, `ReservationsPage.test.tsx` (resumo do recurso de sala, veículo e equipamento).

**Documentação** — card e roadmap do FE-18. `README.md`, `CLAUDE.md`, `docs/` e ADRs não precisaram mudar.

**Pendente** — leitor de tela e E2E completo do FE-24. PR #57 para `develop` (`markdown/pull-requests.md` atualizado: #55 e #56 em `develop`, #57 aberto).

---

## 2026-12-09 — FE-18: layout da tela do recurso e mapa sem hover (ADR 0018, RF86)

**O que foi feito** — a pedido da pessoa responsável: as cadeiras do SVG não têm mais efeito de mouse (anel, dica nativa e a linha que mudava com o cursor saíram; ficam o nome acessível de cada cadeira e o resumo fixo abaixo do desenho). Início e fim passaram para o cartão do recurso, com o funcionamento do dia (dia fechado diz "escolha outra data"). Primeira linha da tela: recurso à esquerda (35%) e calendário maior à direita (65%, células maiores). O cartão do mapa tem como título só a data e o horário escolhidos ("10 de dezembro de 2026 · 10:00 às 12:00", ou só a data antes do horário), centralizado. `BentoCard` ganhou `centerTitle`; `AgendaCalendar` aceita `className`; o período válido saiu para `features/reservations/period.ts`.

**Decisões e ADRs** — pedidos de layout da pessoa responsável; a ADR 0018 só ganhou "no cartão do recurso" no texto da decisão.

**Arquivos principais** — `ResourceAgendaPage.tsx`, `ResourceSpaceMap.tsx` (`MapPeriodFields` e o mapa) e o teste dele, `features/reservations/period.ts`, `components/shared/agenda/SpaceMap.tsx`, `AgendaCalendar.tsx`, `bento/BentoCard.tsx`.

**Documentação** — ADR 0018, card e roadmap do FE-18. `README.md`, `CLAUDE.md` e requisitos não precisaram mudar.

**Pendente** — o mesmo de antes: leitor de tela, E2E completo do FE-24 e o PR desta branch.

---

## 2026-12-09 — FE-18: período antes do mapa e reserva no próprio mapa (ADR 0018, RF86, UC14)

**O que foi feito** — a pedido da pessoa responsável, a tela do recurso (sala e estação) pede primeiro a data (no calendário da tela) e o início e o fim; só então o mapa aparece, mostrando o que está ocupado **nesse período**. O período vai para a URL (`inicio`, `fim`), e trocar a data mantém o horário. A reserva é feita no próprio mapa, pelo botão "Reservar das HH:MM às HH:MM", sem ir para `/reservas/nova`: mesma chamada `POST /reservations` e mesma chave de pedido (RNF07, agora no hook `useCommandId`, usado também pela nova reserva). Na sala de reunião os participantes (RF31) e, para gerente e admin, o "em nome de" (RF24) ficam no mapa. Depois de reservar: toast ("Reserva confirmada." ou "Reserva enviada para aprovação.", RF28) e o mapa já mostra a reserva. Horário passado (RF25), recurso inativo (RF19), conta bloqueada (RF80) e recusa da API aparecem no mapa. Nenhum lugar é clicável: na mesa a reserva ocupa um dos livres e a tela diz que o lugar não é marcado. O link "Reservar" do cartão do recurso ficou só para veículo e equipamento. Saiu o `coversOpening`, que só servia ao mapa do dia.

**Decisões e ADRs** — **ADR 0018** (aceita pela pessoa responsável): primeiro o período, depois o mapa, reserva no mapa, nenhum lugar clicável; substitui da 0016 o trecho do clique no lugar livre. Opção A escolhida pela pessoa responsável: na mesa **não se escolhe lugar** (no teste no navegador, o lugar clicado, A3, não era o que aparecia depois, A1, porque a mesa não grava assento). Assento nomeado fica para uma ADR própria, se pedirem.

**Arquivos principais** — `features/reservations/components/ResourceSpaceMap.tsx` e o teste dele, `features/reservations/command.ts`, `NewReservationForm.tsx`, `ResourceAgendaPage.tsx`, `routes/_app/recursos/$id.tsx`, `components/shared/agenda/SpaceMap.tsx`, `occupation.ts`; no E2E, o passo de UC13 a UC15 de `collaborator.spec.ts` reserva a sala pelo mapa (helper `pickDay` em `steps.ts`).

**Documentação** — ADR 0018 nova, status da 0016 e índice das ADRs; RF86 (requisitos) e UC13 (casos de uso); card e roadmap do FE-18; card do FE-23 (a ordem data, mapa e reserva já vale para sala e estação). `README.md` e `CLAUDE.md` não precisaram mudar.

**Pendente** — conferência com leitor de tela; E2E do fluxo (FE-24); PR desta branch (`feat/fe18-reserva-pelo-mapa`, que leva também a planta vista de cima) ainda não aberto. Ficou uma reserva de teste da conta de colaborador no banco local (mesa da Ala Leste, 10/12, 10h às 12h).

---

## 2026-12-09 — FE-18: planta vista de cima e mapa sem a lista abaixo (RF86, RNF14, RNF32)

**O que foi feito** — a pedido da pessoa responsável, o `SpaceMap` virou uma planta vista de cima: piso de tábuas, paredes, janela, porta com arco de abertura, plantas, cadeiras com encosto viradas para a mesa e sombra leve nos móveis. A cabine ganhou mesa com monitor, teclado e luminária e painéis acústicos; a mesa compartilhada mostra um notebook em cada lugar tomado; a sala de reunião tem mesa oval, viva-voz e tela na parede. A lista abaixo do desenho saiu (repetia o desenho). Para não perder teclado e leitor de tela, cada cadeira tem nome acessível (lugar, estado e horários) e, quando abre a reserva, é botão focável (Enter ou espaço); uma linha abaixo descreve o lugar sob o mouse ou o foco, ou resume os lugares livres; a legenda mostra os estados com ícone. O "+" só aparece onde o clique abre a reserva (não na sala de reunião). O tamanho máximo do desenho acompanha a planta, para a cabine não ocupar a tela toda. A vitrine ganhou a sala de reunião.

**Decisões e ADRs** — decisões da pessoa responsável, tomadas na análise de impacto dos mapas: **4.1** equipamento segue confirmado na hora quando há unidade (RF28 sem mudança; "requisição" é só o formulário); **4.2** sem planta geral com todas as salas, fica o mapa de cada recurso, sem a lista abaixo. Referências consultadas: Robin (planta simples, com entradas), Accessible Buildings (SVG simplificado e de alto contraste), OfficeRnD e Flux (estado por cor no lugar clicável). Sem ADR nova: a ADR 0016 já pede estado com ícone e texto, aqui garantido pelo nome acessível, pela linha do lugar e pela legenda.

**Arquivos principais** — `components/shared/agenda/SpaceMap.tsx`, `features/reservations/components/ResourceSpaceMap.tsx` e o teste dele, `features/preview/components/ComponentesPage.tsx`.

**Documentação** — card e roadmap do FE-18 e painel de PRs. `README.md`, `CLAUDE.md`, requisitos e ADRs não precisaram mudar.

**Pendente** — conferência com leitor de tela; mesa com muitos lugares fica pequena no celular (o desenho encolhe para caber); FE-21 e FE-22 seguem com o desenho do carrinho e a leitura em lote a definir.

---

## 2026-12-09 — `make dev`: ajustes da revisão do PR #56

**O que foi feito** — API e Vite escutam só em 127.0.0.1 no `make dev` (variável nova `API_HOST`, padrão `0.0.0.0` no Docker); porta do front passa a 47090 (`DEV_WEB_PORT`), fora do padrão como pede a ADR 0008; o `.env` é lido depois de criado; o Prisma Client é gerado e o seed do primeiro admin roda antes de subir; se um processo cair, o outro é encerrado; o proxy do Vite segue `API_PORT`.

**Arquivos principais** — `Makefile`, `api/src/config/env.validation.ts`, `api/src/main.ts`.

**Documentação** — `README.md`, `CLAUDE.md`, `.env.example`, painel de PRs. **Pendente** — `make seed-dev` e `make get-account` seguem pelo container (registrado no README).

---

## 2026-12-09 — `make dev`: hot-reload com API e front no host

**O que foi feito** — a pedido da pessoa responsável: `make dev` para `api` e `web` do Docker, sobe banco e Mailpit, aplica as migrações e roda no host a API (Nest em modo watch) e o front (Vite em 5173), que recarregam a cada mudança. `Ctrl+C` encerra os dois.

**Decisões e ADRs** — sem ADR. Para o e-mail funcionar com a API no host, `docker/compose.dev.yml` publica o SMTP do Mailpit só em 127.0.0.1, e só no `make dev`; o `make up` segue sem publicar (arquitetura 1.1).

**Arquivos principais** — `Makefile`, `docker/compose.dev.yml`.

**Documentação** — `README.md`, `CLAUDE.md`, `docs/arquitetura.md` (tabela de portas) e `.env.example`.

**Pendente** — nada.

---

## 2026-12-09 — FE-18: teste do seed conta a mesa compartilhada

**O que foi feito** — o teste do `seed-dev` esperava 11 recursos; com a "Mesa Compartilhada Ala Leste" são 12. O commit anterior foi enviado sem o `make check` completo, e o teste falhou.

**Documentação** — nada mudou. **Pendente** — nada.

---

## 2026-12-09 — FE-18: mapas em SVG da cabine, da mesa compartilhada e da sala de reunião (RF86, RF87, RF32)

**O que foi feito** — a pedido da pessoa responsável, o mapa aparece para toda sala e estação, desenhado em SVG conforme o tipo: cabine (mesa e cadeira), mesa compartilhada (lugares A1 a An) e sala de reunião (mesa oval, uma cadeira por lugar). Círculo com as iniciais de quem reservou, "+" no lugar vazio; na cabine e na mesa, clicar no lugar livre abre a reserva; na sala de reunião há uma ação só, para a sala. A lista em texto segue abaixo do desenho.

**Decisões e ADRs** — decisão da pessoa responsável: o mapa mostra o dia inteiro (não um horário escolhido). Na mesa, as reservas são distribuídas pelos lugares (quem começa depois de outra terminar reaproveita o lugar), sem lugar nomeado (ADR 0016). Na sala, só o dono tem nome; os participantes aparecem como círculo genérico (a leitura não traz os nomes). O FE-18 absorveu o desenho do FE-19 e do FE-20; os cards foram ajustados.

**Arquivos principais** — `components/shared/agenda/SpaceMap.tsx`, `occupation.ts` (`assignSeats`), `features/reservations/components/ResourceSpaceMap.tsx`.

**Documentação** — requisitos (RF86), cards e roadmaps do FE-18, FE-19 e FE-20. O `seed-dev` ganhou a "Mesa Compartilhada Ala Leste" (6 lugares) para conferir o desenho.

**Pendente** — conferência visual e em celular; reservas além do total de lugares (em andamento após reduzir a mesa) não aparecem no desenho.

---

## 2026-12-09 — FE-18: círculo com as iniciais de quem reservou (RF86, RF40)

**O que foi feito** — o lugar reservado mostra um círculo por pessoa com as iniciais; sem permissão para o nome, um ícone genérico. O lugar vazio segue sem círculo.

**Decisões e ADRs** — decisão da pessoa responsável: iniciais, não foto (o sistema não tem foto de usuário; seria requisito novo), e só no lugar reservado.

**Arquivos principais** — `components/shared/agenda/SpaceMap.tsx`.

**Documentação** — card do FE-18; nada mais mudou. **Pendente** — conferência visual.

---

## 2026-12-09 — FE-18: ajustes da revisão do PR #55

**O que foi feito** — o que já passou não conta como horário livre, e dia encerrado aparece como "Encerrado" sem link (RF25); "Sua reserva" diz se ainda há horário; recurso inativo é dito em texto; falha ao atualizar não apaga o mapa; teste da sala de reunião passou a provar a ausência do cartão.

**Documentação** — painel de PRs; nada mais mudou. **Pendente** — conferência visual, em celular e com leitor de tela; E2E (FE-24).

---

## 2026-12-09 — FE-18: mapa do espaço e sala individual (RF86, RNF14, RNF32)

**O que foi feito** — componente `SpaceMap` e o mapa da sala ou estação individual na tela do recurso, para o dia escolhido: livre, ocupado ou "sua reserva", com ícone e texto, os horários ocupados e quem reservou quando visível. "Abrir reserva" leva à nova reserva. Entrou na vitrine.

**Decisões e ADRs** — como a ocupação é do dia, o lugar segue "livre" enquanto houver horário dentro do funcionamento e só vira "ocupado" com o dia tomado. Sem ADR nova; confirmar com a pessoa responsável.

**Arquivos principais** — `components/shared/agenda/SpaceMap.tsx`, `features/reservations/components/SingleSpaceMap.tsx`.

**Documentação** — requisitos (RF86); `README.md` e `CLAUDE.md` não precisaram mudar.

**Pendente** — conferência visual, de contraste, em celular e com leitor de tela; E2E (FE-24).

---

## 2026-12-09 — BE-32: ajustes da revisão do PR #54

**O que foi feito** — teste da visibilidade do nome para o gerente (RF39). A revisão não achou bug.

**Documentação** — painel de PRs; nada mais mudou. **Pendente** — para o FE-18 em diante: a ocupação vem sem agregação por horário (o mapa calcula o pico do período escolhido), sem status nem id da reserva, e `seats` pode passar de `total` em reserva em andamento após redução de lugares; o Scalar mostra a rota sem o formato da resposta.

---

## 2026-12-09 — BE-32: leitura de ocupação do recurso no dia (RF86, RNF12)

**O que foi feito** — `GET /resources/:id/occupancy?date=AAAA-MM-DD` devolve o total de lugares e cada ocupação do dia (período, lugares tomados, "meu" e o nome de quem reservou só para quem pode ver, RF40). Lê da `RESERVATION_AGENDA_VIEW` (ADR 0004), compartilhando a consulta com a agenda. Testes unitários, de integração e de volume.

**Decisões e ADRs** — ADR 0016; nenhuma nova.

**Arquivos principais** — `reservations/queries/occupancy.ts` e `agenda.ts`.

**Documentação** — arquitetura (rota) e glossário; o contrato no Scalar é gerado da rota. `README.md` e `CLAUDE.md` não precisaram mudar.

**Pendente** — o teste "UC16, UC29" de `admin-resources.spec.ts` falhou uma vez e passou ao repetir; hipótese: o job de cancelamento automático rodou no meio dele.

---

## 2026-12-09 — BE-31: ajustes da revisão do PR #53

**O que foi feito** — as restrições `CHECK` passam a recusar `capacity` nula (RF87); o formulário de recurso mantém e edita os lugares da mesa compartilhada, que antes não podia ser salva pela tela.

**Arquivos principais** — migração do BE-31, `web/src/features/resources/`.

**Documentação** — `docs/modelagem.md` e card do FE-19. **Pendente** — criar mesa pela tela e lugares livres na agenda (FE-19); quem já tinha aplicado a migração localmente precisa recriar o banco.

---

## 2026-12-09 — BE-31: tipo de espaço e modo de ocupação do recurso (ADR 0016, RF87)

**O que foi feito** — `RESOURCES.layout` e `occupancy_mode`, com migração e duas restrições `CHECK`. A mesa compartilhada (estação com 2 lugares ou mais) soma lugares por período e recusa acima do total com `NO_SEATS_AVAILABLE`; cada pessoa segue com um lugar por vez (RF26). A edição que reduz lugares cancela o excedente (RF69). O `seed-dev` cria as salas coletivas como `meeting`. Testes unitários e de integração, inclusive pedidos simultâneos.

**Decisões e ADRs** — ADR 0016. A sala deriva o tipo da capacidade; a estação escolhe na criação e não muda depois.

**Arquivos principais** — `api/prisma/`, `reservations/commands/checks.ts`, `reservations/rules/reservation-rules.ts`, `resources/category-fields.ts`.

**Documentação** — casos de uso, requisitos, modelagem, glossário, códigos de erro, arquitetura e a skill `comando-de-reserva`; `README.md` e `CLAUDE.md` não precisaram mudar.

**Pendente** — o formulário de recurso do front não envia `layout` nem os lugares da estação: não cria mesa compartilhada, e editar uma por ele é recusado (resolver no FE-19 ou antes). `seed-dev` e E2E não rodaram.

---

## 2026-12-09 — Testes limitados a 4 processos para não estourar a RAM

**O que foi feito** — o `make check` congelava a máquina (12 núcleos, 15 GB). Jest e Vitest abriam um processo por núcleo; agora `maxWorkers: 4`, e o Jest recicla o processo acima de 768 MB. Com o limite, a rotina consumiu no máximo cerca de 4,3 GB. A causa é inferida: o consumo sem limite não foi medido.

**Decisões e ADRs** — nenhuma ADR; cobertura e testes não mudam.

**Arquivos principais** — `api/jest.config.mjs`, `web/vitest.config.ts`.

**Documentação** — nada precisou mudar. **Pendente** — `make test-e2e` não foi medido.

---

## 2026-12-09 — FE-17: ajustes da revisão do PR #52

**O que foi feito** — o teste de `schemas.ts` só ignora a falta do arquivo (`ENOENT`) e relança qualquer outra falha de leitura; a linha dos 72 caracteres na seção 9 do catálogo diz que o limite é do algoritmo de hash e que a regra de força é o RF78.

**Documentação** — `docs/codigos-de-erro.md`; nada mais mudou. **Pendente** — merge do #52.

---

## 2026-12-09 — FE-17: status nos itens 8.2 e 8.4 do roadmap geral

**O que foi feito** — os itens 8.2 e 8.4 de `markdown/roadmap.md` diziam "em andamento" e passam a "em revisão (PR #52)", como o resto do registro do FE-17.

**Documentação** — só o roadmap geral; nada mais precisou mudar. **Pendente** — merge do #52.

---

## 2026-12-09 — FE-17: revisão de mensagens e privacidade (RNF15, RNF16, RNF20, RNF30)

**O que foi feito** — conferência das mensagens em tela contra `docs/codigos-de-erro.md`: os 68 códigos da API batem com `lib/errors.ts`. Achado: as ~20 mensagens de validação dos formulários (`schemas.ts`, só no front) não estavam no catálogo, apesar da regra "erros só pelo catálogo". Criada a seção 9 do catálogo com elas, cada uma com a origem (RF/UC), e um teste em `lib/errors.test.ts` que falha se um `schemas.ts` ganhar mensagem fora da tabela (conferido removendo uma linha: o teste falha). Privacidade: nenhuma tela desmascara e-mail, o front exibe o que a API devolve; teste novo na auditoria (RNF30). Nenhuma mudança de comportamento em tela.

**Decisões e ADRs** — nenhuma ADR; a seção 9 só documenta o que já existia. **Limite:** não comparei as mensagens de notificação e de mudança de equipe, que vêm da API, com o código da API.

**Arquivos principais** — `docs/codigos-de-erro.md`, `web/src/lib/errors.test.ts`, `web/src/features/audit/components/AuditPage.test.tsx`, roadmap da tarefa.

**Documentação** — `docs/codigos-de-erro.md` (seção 9), roadmap, `tasks/README.md`, painel de PRs (#51 mergeado, #52 aberto); `CLAUDE.md` não precisou mudar.

**Pendente** — E2E dos UCs do card não rodou aqui.

---

## 2026-12-09 — FE-16: revisão de responsividade (RNF14)

**O que foi feito** — varredura de código em todas as telas atrás de largura fixa, grade sem quebra e overflow. Também: nomes longos nas listas de gerentes e colaboradores da equipe (`TeamCard`) passam a quebrar (`min-w-0 break-words`) em vez de empurrar o botão "Remover". Só um problema real: a linha de horários de funcionamento (`BusinessHoursForm`) somava ~392 px (mais que os 248 px úteis em 320 px) e estourava um celular de 320 px; agora quebra linha (`flex-wrap`, rótulo `w-full sm:w-28`). O resto já era responsivo (formulários `sm:grid-cols-*`, agenda com rolagem horizontal, sino e diálogos com largura máxima).

**Decisões e ADRs** — nenhuma. **Limite honesto:** conferência por leitura de código, não por tela aberta; o E2E em viewport de celular e a conferência visual ficam com a pessoa responsável.

**Arquivos principais** — `web/src/features/settings/components/BusinessHoursForm.tsx`, roadmap da tarefa, `markdown/roadmap.md`, `tasks/README.md`, painel de PRs (#50 mergeado, #51 aberto).

**Documentação** — `docs/` e `CLAUDE.md` não precisaram mudar.

**Pendente** — conferência visual em celular; depois FE-17.

---

## 2026-12-09 — R.10: ajustes da revisão do seletor de data (RNF14, RNF32)

**O que foi feito** — `DateField`: o dia escolhido entra na descrição acessível do botão (o nome continua o rótulo, para `getByLabel` achar o campo), o erro ganhou `role="alert"`, `ref` do react-hook-form chega ao botão (foco no campo com erro) e clicar de novo no dia já escolhido fecha o calendário (`required` no `AgendaCalendar`). Teste novo para o mesmo dia.

**Documentação** — nada além do roadmap já atualizado; `docs/` e `CLAUDE.md` não mudaram. **Pendente** — E2E (`pickDate`) não rodou aqui.

---

## 2026-12-09 — R.10: seletor de data da reserva com calendário (RF23, RNF19, RNF14)

**O que foi feito** — a pedido da pessoa responsável, o `<input type="date">` da nova reserva e da alteração virou `DateField`: um botão com o dia por extenso que abre o `AgendaCalendar` (ADR 0011) num popover. O valor continua `AAAA-MM-DD` (`lib/date.ts`), então o payload e o schema não mudam. `PeriodFields` usa `Controller`; `AgendaCalendar` aceita data vazia. Teste novo `DateField.test.tsx`; testes de reserva ajustados (helper `pickDay`, prazo de 30 s no teste do veículo, que anda ~38 meses até 2030); E2E do colaborador usa o helper `pickDate` em `e2e/tests/steps.ts`.

**Decisões e ADRs** — sem ADR nova (o calendário próprio é a ADR 0011). Hora de início e fim seguem `type="time"` nativo. **Risco:** o E2E não rodou aqui, então `pickDate` está conferido só por leitura, `tsc` e lint.

**Arquivos principais** — `web/src/components/shared/DateField.tsx`, `agenda/AgendaCalendar.tsx`, `features/reservations/components/{PeriodFields,NewReservationForm,ChangeReservationForm}.tsx`, `e2e/tests/{steps,collaborator.spec}.ts`.

**Documentação** — roadmap do R.10; `docs/` e `CLAUDE.md` não precisaram mudar (o calendário já está na ADR 0011 e na arquitetura).

**Pendente** — rodar o E2E (`make test-e2e`); conferência em celular do calendário no popover (RNF14).

---

## 2026-12-09 — R.10: componentes da vitrine aplicados nas telas (RNF16, RNF33)

**O que foi feito** — varredura por busca de código: o que restava de marcação à mão eram três mensagens de erro (`LoginForm`, `ChangePasswordForm`, `BusinessHoursForm`) e o texto de estado de reserva das listas e do detalhe. Criado `AlertText` (usado pelo `ErrorAlert`); `ReservationSummary` passou a mostrar `StatusBadge`; `STATUS_LABELS` saiu. Sem funcionalidade nova.

**Decisões e ADRs** — decisão da pessoa responsável: o selo pendente diz "Aguardando aprovação" em todo o sistema (a agenda dizia "Pendente"). **Bug encontrado:** `StatusBadge` conhecia só `cancelled`, e a API escreve `canceled`, então reserva cancelada apareceria como "Status desconhecido"; agora aceita as duas grafias. Ficou de fora, por ser mudança de interação: trocar o `<input type="date">` da nova reserva pelo `AgendaCalendar`. Exceções justificadas (`<select>` e `<textarea>` dos próprios campos, `<details>` da auditoria, `<h3>` dos cartões de equipe) estão no roadmap da tarefa.

**Arquivos principais** — `web/src/components/shared/{ErrorAlert,StatusBadge}.tsx`, `features/reservations/components/ReservationSummary.tsx`, `features/reservations/labels.ts`, `features/auth/components/{LoginForm,ChangePasswordForm}.tsx`, `features/settings/components/BusinessHoursForm.tsx`.

**Documentação** — roadmap do R.10, `markdown/roadmap.md`, `tasks/README.md`, painel de PRs; `docs/` e `CLAUDE.md` não precisaram mudar. Este PR leva também o registro do R.6 concluído (commit `35a8d79`).

**Pendente** — decidir o seletor de data da reserva; E2E não rodou aqui (o E2E do colaborador confere "Aguardando aprovação", "Confirmada" e "Cancelada", que seguem iguais); conferência em celular.

---

## 2026-12-09 — R.6 concluído: #47, #48 e #49 mergeados na `develop` (RNF33)

**O que foi feito** — por autorização da pessoa responsável (merge automático em ordem, já que todo PR passa por revisão de subagente), mergeei o #47 e retargetei o #48 e o #49 para `develop` antes de mergear cada um. As três revisões não acharam nada importante. `tsc`, lint e testes do `web` seguem verdes na `develop`. R.6 passa a `feito`; o que resta é a conferência em celular (RNF14) e o E2E, que não rodam aqui.

**Decisões e ADRs** — sem ADR. A correção do build do `web` (`errors.test.ts`) entrou na `develop` pelo #47.

**Arquivos principais** — `tasks/ui/R6-telas-em-bento/roadmap.md`, `markdown/roadmap.md`, `tasks/README.md`, `markdown/pull-requests.md`.

**Documentação** — os arquivos acima; `docs/` não precisou mudar.

**Pendente** — R.10 (varredura dos componentes nos três perfis); depois FE-16 e FE-17; fase 9.

---

## 2026-12-09 — R.6, parte 4: autenticação em bento (RNF33, RNF14)

**O que foi feito** — as cinco telas sem sessão (login, esqueci a senha, redefinir, aceitar convite e troca de senha) passam todas pelo `AuthCard`, que agora tem fundo `canvas` e põe o formulário num cartão bento (sem borda, `shadow-card`, mesmo respiro). Sem funcionalidade nova. `AuthCard.test.tsx`. Com isso, as quatro partes do R.6 estão entregues em PRs. No painel de PRs, o #48 ganhou o link.

**Decisões e ADRs** — sem ADR. Branch empilhada sobre a da parte 3 (#48 ainda aberto). A revisão do #48 não achou nada importante.

**Arquivos principais** — `web/src/features/auth/components/AuthCard.tsx`, `AuthCard.test.tsx`.

**Documentação** — roadmap do R.6, `markdown/roadmap.md`, painel de PRs; `docs/` e `CLAUDE.md` não precisaram mudar (já citam o layout em cartões).

**Pendente** — merge dos #47, #48 e #49; conferência em celular; E2E não rodou aqui; depois R.10.

---

## 2026-12-09 — Documentação do redesenho em dia: arquitetura, CLAUDE.md e skill (ADR 0017, R.7)

**O que foi feito** — revisão da documentação depois de R.5, R.9, R.7 e R.6 (partes 1 a 3). `docs/arquitetura.md` descreve `Page`/`Section`, os campos padronizados e o toast; o `CLAUDE.md` da raiz inclui o `sonner` na stack; o `web/CLAUDE.md` ganha as regras de usar os componentes de `shared/` e de toast para sucesso; a skill `nova-tela-web` aponta para os campos de `shared/` e para o toast. Faltavam esses quatro pontos.

**Decisões e ADRs** — sem ADR nova.

**Arquivos principais** — `docs/arquitetura.md`, `CLAUDE.md`, `web/CLAUDE.md`, `.claude/skills/nova-tela-web/SKILL.md`.

**Documentação** — os próprios arquivos acima; `README.md` não cita nada disso e não precisou mudar.

**Pendente** — parte 4 do R.6.

---

## 2026-12-09 — R.6, parte 3: notificações, auditoria e configurações em bento (RNF33, RNF14)

**O que foi feito** — notificações com cartão "Avisos" (marcar todas como lidas, erro, carregando e vazio) acima dos cartões por dia; auditoria com cartões "Filtros" e "Registros da auditoria" (lista e paginação); configurações com cartão de carregamento "Funcionamento e limites". O perfil já tinha dois cartões, então não mudou. Sem funcionalidade nova. Três testes novos em `bento.test.tsx`.

**Decisões e ADRs** — sem ADR. O erro das configurações continua fora do cartão, como antes. Branch empilhada sobre a da parte 2, porque o #47 ainda não foi mergeado.

**Arquivos principais** — `web/src/features/notifications/components/NotificationsPage.tsx`, `features/audit/components/AuditPage.tsx`, `features/settings/components/SettingsPage.tsx`, `routes/_app/bento.test.tsx`.

**Documentação** — roadmap do R.6, `markdown/roadmap.md`, painel de PRs; `README.md` e `docs/` não precisaram mudar.

**Pendente** — parte 4 do R.6 (autenticação); conferência em celular; E2E não rodou aqui.

---

## 2026-12-09 — R.6, parte 2: ajustes de texto após a revisão do #47 (RNF33)

**O que foi feito** — revisão por subagente sem achado importante. Corrigida só a redação do status do R.6 no roadmap da tarefa e em `markdown/roadmap.md` ("parte 1 de 4 feita; parte 2 em revisão").

**Documentação** — os dois arquivos acima; o resto não precisou mudar.

**Pendente** — partes 3 e 4 do R.6.

---

## 2026-12-09 — R.6, parte 2: pendências, equipes e usuários em bento (RNF33, RNF14)

**O que foi feito** — pendências com cartão "Filtros"; usuários com cartão "Lista de usuários" (filtro por equipe, erro e lista; a confirmação de impacto fica acima dele); as duas telas de equipes com cartão "Equipes" para os estados carregando e vazio. Os cartões de equipe, convites, transferências e pedidos já eram `Section`. Sem funcionalidade nova. Quatro testes novos em `bento.test.tsx`.

**Decisões e ADRs** — sem ADR. O #46 foi mergeado antes de a correção do build do `web` (`errors.test.ts`, commit `9002bc9`) subir; este PR a leva por `cherry-pick`, porque a `develop` ficou sem conseguir gerar a imagem do `web`. Título "Lista de usuários" (e não "Usuários") para não repetir o `h1`.

**Arquivos principais** — `web/src/features/pending/components/PendingPage.tsx`, `features/users/components/UsersPage.tsx`, `features/teams/components/{TeamsPage,ManagerTeamsPage}.tsx`, `routes/_app/bento.test.tsx`, `lib/errors.test.ts`.

**Documentação** — roadmap do R.6, `markdown/roadmap.md`, painel de PRs; `README.md` e `docs/` não precisaram mudar.

**Pendente** — partes 3 e 4 do R.6; conferência em celular; E2E não rodou aqui.

---

## 2026-12-09 — Correção: build do `web` falhava por erro de tipo em `errors.test.ts` (RNF16)

**O que foi feito** — `make up` não gerava a imagem do `web`: o `npm run build` roda `tsc`, que acusava `errors.test.ts(29,42)` (`code` do `matchAll` é `string | undefined`). A imagem antiga seguia no ar, e as telas novas não apareciam. O desestruturador passou a ter valor padrão (`code = ''`). Era o erro de tipo antigo que as entradas do R.5 e do R.9 registravam como pendência. Depois da correção, `make up` reconstruiu e subiu `web`, `api`, `db` e `mailpit`, todos saudáveis.

**Decisões e ADRs** — sem ADR. O teste continua sem baixar nada de cobertura.

**Arquivos principais** — `web/src/lib/errors.test.ts`.

**Documentação** — roadmaps do R.5 e do R.9 deixam de citar a pendência; o resto não precisou mudar.

**Pendente** — conferir as telas na porta 47080; parte 2 do R.6.

---

## 2026-12-09 — R.6, parte 1: Home, recursos e reservas em bento (RNF33, RNF14)

**O que foi feito** — a Home virou grade bento (cartões Reservar, em destaque, e Próximas reservas); o catálogo e a gestão de recursos ganharam cartões "Catálogo" e "Recursos cadastrados"; as reservas, cartões "Filtros" e de lista; a nova reserva, "Escolher recurso" e "Dados da reserva". Só organização e aparência, sem funcionalidade nova. `bento.test.tsx` confere os cartões. O R.6 foi dividido em quatro PRs (esta é a parte 1); as partes 2 a 4 ficam pendentes no roadmap da tarefa.

**Decisões e ADRs** — sem ADR nova. Verificado que #42, #44 e #45 estão na `develop` (R.5, R.9 e R.7 feitos), então a branch saiu da `develop`.

**Arquivos principais** — `web/src/features/auth/components/Home.tsx`, `features/resources/components/{CatalogPage,ResourcesPage}.tsx`, `features/reservations/components/{ReservationsPage,NewReservationPage}.tsx`, `routes/_app/bento.test.tsx`.

**Documentação** — roadmap do R.6, `markdown/roadmap.md`, `tasks/README.md` (R.5, R.7 e R.9 como feitos), painel de PRs; `README.md` e `docs/` não precisaram mudar.

**Revisão do #46 (subagente)** — corrigido: `getByLabel('Recurso')` do E2E do colaborador passou a `exact`, porque casaria também com a região "Escolher recurso" (modo estrito do Playwright); erro de digitação; teste confirma que "Dados da reserva" só aparece com recurso escolhido. Região e lista com o mesmo nome (Home, reservas) ficam: papéis diferentes, só redundância para leitor de tela.

**Pendente** — partes 2 a 4 do R.6; conferência em celular; E2E não rodou aqui.

---

## 2026-12-09 — R.7: toast de sucesso com sonner (RNF16, RNF33)

**O que foi feito** — `sonner` instalado (o bloqueio `EALLOWSCRIPTS` não se repetiu). `Toaster` em `App` (cartão sem borda, `rounded-sm`, sombra de cartão), `lib/notify.ts` e `useAction` com mensagem de sucesso opcional. Trocadas por toast as mensagens soltas de limites salvos, nome salvo, senha alterada (perfil) e reserva alterada. Vitrine `/componentes` ganhou o aviso. Sem funcionalidade nova.

**Decisões e ADRs** — erro de regra fica no `ErrorAlert` junto do campo (sem duplicar em toast); o aviso de convite com e-mail que não saiu e as mensagens de recuperação de senha ficam inline. ADR 0015 anota que o sonner foi resolvido. `toast.dismiss()` no `afterEach` do Vitest, porque o estado do sonner é global. Branch derivada da do R.5, que contém o R.9, porque o #43 foi mergeado nela e não na `develop`; o #44 leva o R.9 à `develop`.

**Arquivos principais** — `web/src/components/shared/Toaster.tsx`, `lib/notify.ts`, `lib/use-action.ts`, `app.tsx`, `test/setup.ts`, `e2e/tests/admin.spec.ts`, `web/package.json`.

**Documentação** — ADR 0015, `web/CLAUDE.md` (tratamento de 409/422), roadmaps de R.5, R.7 e R.9, `markdown/roadmap.md`, `tasks/README.md`, painel de PRs; `README.md` e `docs/` não precisaram mudar.

**Revisão do #45 (subagente)** — corrigido: as asserções de UC24 no E2E do colaborador usavam `getByRole('status')` e podiam achar o toast "Senha alterada." junto do aviso inline (modo estrito do Playwright); agora leem o texto. Registrado que o toast não tem ícone nem cor de sucesso e que o de senha no perfil some em 4 s.

**Pendente** — E2E não rodou aqui; decidir se a pessoa responsável quer erro de regra em toast; merge do #44 e do #45; depois R.6.

---

## 2026-12-09 — R.9: campos de formulário sem borda (RNF34, RNF32)

**O que foi feito** — `Field`, `SelectField` e o novo `Textarea` passam a usar o padrão dos cartões (`field-style.ts`): sem borda, sombra de cartão (`shadow-(--shadow-card)`, que o tailwind-merge resolve sobre o `shadow-xs` do Shadcn), `rounded-sm`, fundo `field`, anel de foco e de erro. `FieldInput` cobre os campos sem rótulo próprio (horários da configuração, motivo da recusa). A descrição do recurso virou `Textarea`. Token `field` na paleta e no `@theme`; vitrine e testes (`Fields.test.tsx`) atualizados.

**Decisões e ADRs** — ADR 0017: o fundo do campo não chega a 3:1 contra o cartão, então ficou como exceção registrada em `contrast.test.ts`; texto sobre o campo passa de 4.5:1 e o anel, de 3:1. Status da ADR 0015 aponta para a 0017. RNF34 deixou de ser "planejado". Branch empilhada sobre a do R.5 (PR #42).

**Arquivos principais** — `web/src/components/shared/{Field,FieldInput,SelectField,Textarea,field-style}`, `theme/palette.ts`, `index.css`, `theme/contrast.test.ts`, `features/resources/components/ResourceForm.tsx`.

**Documentação** — `docs/requisitos.md` (RNF34), ADRs 0015 e 0017, roadmap da tarefa, `markdown/roadmap.md`, `tasks/README.md`; `README.md` e `CLAUDE.md` não precisaram mudar.

**Revisão do #43 (subagente)** — corrigidos: sombra que não valia nos campos com `Input`; `SelectField` sem `aria-describedby`; texto da exceção de contraste, agora explícito (campo em repouso ~1,1:1, abaixo do 3:1 do WCAG 1.4.11). PR registrado no painel.

**Pendente** — borda do `ui/checkbox`; conferência em celular; merge do #42 e do #43.

---

## 2026-12-09 — R.5: ajustes da revisão do #42 (RNF32, RNF14)

**O que foi feito** — revisão por subagente, sem achado grave. Corrigido: `InfoTip` mantém contorno (`outline`, `border-muted-foreground`) para o 3:1 do RNF32; `ImpactConfirm` perdeu o anel de 1px (a ADR 0015 pede cartão sem borda; ficam fundo e sombra); formatação do `NotificationBell` e ordem de import do `BusinessHoursForm`; nota no roadmap da tarefa sobre testes e vitrine.

**Decisões e ADRs** — o contraste da borda do `ui/checkbox` gerado fica para o R.9 (ADR 0017).

**Documentação** — roadmap da R.5 atualizado; o resto não precisou mudar.

**Pendente** — merge do #42; R.9.

---

## 2026-12-09 — Painel de PRs: #41 em develop e #42 aberto (RNF33)

**O que foi feito** — `markdown/pull-requests.md`: #41 passou a `em develop` (estava "a abrir"); #42 (R.5) registrado como `aberto`.

**Documentação** — nada além do painel precisou mudar.

**Pendente** — merge do #42 pela pessoa responsável; depois R.9.

---

## 2026-12-09 — R.5: wrappers Shadcn nos painéis feitos à mão (RNF14, RNF33)

**O que foi feito** — `InfoTip` passa a usar `Tooltip` e `Button` do Shadcn; `NotificationBell`, `Popover`; `TeamChangeDialog`, `AlertDialog`; `ImpactConfirm` ganhou superfície sem borda com sombra de cartão. Os `<button>` do `PeoplePicker`, do `NotificationItem` e do sininho viraram `Button`, e o checkbox do horário de funcionamento virou `ui/checkbox` (adicionado pela CLI do Shadcn). Sem funcionalidade nova.

**Decisões e ADRs** — o `<select>` nativo do `SelectField` fica (ADR 0015); o estilo dos campos é do R.9. `ResizeObserver` simulado no setup do Vitest porque o jsdom não o tem.

**Arquivos principais** — `web/src/components/shared/InfoTip.tsx`, `ImpactConfirm.tsx`, `features/notifications/components/*`, `features/reservations/components/PeoplePicker.tsx`, `features/settings/components/BusinessHoursForm.tsx`, `components/ui/checkbox.tsx`, `src/test/setup.ts`.

**Documentação** — roadmap da tarefa, `markdown/roadmap.md` e `tasks/README.md` atualizados; `docs/` e `CLAUDE.md` não precisaram mudar.

**Pendente** — erro de tipo antigo em `errors.test.ts`; PR e merge; seguir para R.9.

---

## 2026-12-09 — Card R.10: aplicar os componentes da vitrine em todos os fluxos (RNF33, RNF34)

**O que foi feito** — novo card [R.10](../tasks/ui/R10-aplicar-componentes-da-vitrine/card.md), a pedido da pessoa responsável: varredura de conformidade para que toda peça da vitrine `/componentes` seja usada nas telas de administrador, gerente, colaborador e sem sessão. Vem depois de R.6 e antes de FE-16 e FE-17. Sem funcionalidade nova.

**Decisões e ADRs** — sem ADR nova. R.6 organiza o layout; R.10 confere a conformidade, com critério por busca de marcação feita à mão.

**Arquivos principais** — `tasks/ui/R10-*`, `tasks/README.md`, `markdown/roadmap.md`, `markdown/plano-pendencias.md`, `tasks/ui/FE-16-responsividade/card.md`.

**Documentação** — ajustados os arquivos acima; `docs/` e `CLAUDE.md` não precisaram mudar.

**Pendente** — executar R.10 depois de R.5, R.9, R.7 e R.6.

---

## 2026-12-09 — Painel de PRs: #41 aberto com o planejamento dos mapas (RNF33)

**O que foi feito** — `markdown/pull-requests.md` registra o #41 (`docs/planejamento-mapas-e-redesenho` para `develop`) como `aberto`.

**Documentação** — nada além do painel precisou mudar.

**Pendente** — merge do #41 pela pessoa responsável.

---

## 2026-12-09 — ADRs 0016 e 0017 aceitas e numeração confirmada (RF86 a RF89, RNF34)

**O que foi feito** — decisão da pessoa responsável em conversa: as ADRs 0016 (mapa de espaço e ocupação compartilhada) e 0017 (campos sem borda) passam a `aceita`; a numeração proposta (BE-31, BE-32, FE-18 a FE-24, R.9, RF86 a RF89, RNF34) fica confirmada; a pesquisa de referências e a imagem do Koalendar são dispensadas.

**Decisões e ADRs** — ADR 0016 e ADR 0017 aceitas. A 0017 substitui a parte da 0015 sobre a borda escura do campo. Os itens "ADR aceita" saíram das entregas de BE-31 e R.9.

**Arquivos principais** — `docs/adr/0016-*`, `docs/adr/0017-*`, `docs/adr/README.md`, `markdown/roadmap.md`, `markdown/pull-requests.md`, `docs/requisitos.md`, roadmaps de BE-31 e R.9.

**Documentação** — ajustados os arquivos acima; os demais não precisaram mudar.

**Pendente** — abrir o PR e registrar o número no painel; conferir o 3:1 do campo sem borda no R.9 (RNF32).

---

## 2026-12-09 — Planejamento: cards R.5, R.6, R.7, R.9 e fase 9 de mapas de reserva (RF86 a RF89, RNF34)

**O que foi feito** — estruturação, sem código, de duas frentes. (1) Redesenho: cards de R.5, R.6 e R.7, que não tinham pasta em `tasks/`, e de **R.9** (campos sem borda, sombra leve, cantos quase retos), com ordem R.5, R.9, R.7, R.6, antes de FE-16 e FE-17. (2) **Fase 9, mapas de reserva** (referência de UX: Koalendar): BE-31 (tipo de espaço e modo de ocupação), BE-32 (leitura de ocupação), FE-18 (`SpaceMap` e sala individual), FE-19 (mesa compartilhada), FE-20 (sala de reunião), FE-21 (caixa de periféricos), FE-22 (lista de veículos), FE-23 (fluxo em passos) e FE-24 (E2E). Requisitos novos como **planejados**: RF86 a RF89 e RNF34.

**Decisões e ADRs** — decisão da pessoa responsável: sem assento nomeado, o mapa é só visual. **ADR 0016** (mapa e ocupação compartilhada; mesa reaproveita a soma do equipamento, RF27) e **ADR 0017** (campos sem borda; substitui a parte da 0015 sobre a borda escura do campo), ambas `proposta`. R.4 passou a `feito`, porque o #24 já está em `develop`.

**Arquivos principais** — `docs/adr/0016-*`, `docs/adr/0017-*`, `tasks/ui/R5-*`, `R6-*`, `R7-*`, `R9-*`, `tasks/recursos/BE-31-*` a `FE-24-*`, `tasks/reservas/FE-23-*`, `markdown/roadmap.md`, `tasks/README.md`.

**Documentação** — atualizados `docs/requisitos.md` (RF86 a RF89, RNF34), `docs/casos-de-uso.md` (UC13, 3.4), `docs/modelagem.md` (2.6, como planejado), `docs/glossario.md`, `docs/adr/README.md`, `markdown/plano-pendencias.md`, `markdown/pull-requests.md`. Não precisaram mudar: `README.md`, `arquitetura.md`, `fluxos.md`, `matriz-permissoes.md` e os `CLAUDE.md`, porque nada foi implementado.

**Pendente** — a pessoa responsável aceitar as ADRs 0016 e 0017; pesquisar referências (Koalendar e ferramentas de mapa de piso) ao aceitar a 0016, porque a imagem enviada não foi aberta; confirmar a numeração BE-31, FE-18 a FE-24 e RF86 a RF89; conferir o RNF32 (3:1 do campo) sem borda; abrir o PR e registrar o número no painel.

---

## 2026-12-09 — Painel de PRs: #37 e #38 em develop e situação do plano (RNF33)

**O que foi feito** — `markdown/pull-requests.md` ganhou o #37 e o #38 como `em develop`; `markdown/plano-pendencias.md` ganhou a situação atual. Todos os PRs do plano, de #30 a #38, estão em `develop`.

**Também** — o #39 entrou no painel; INF-06 e INF-07 ganharam a nota "executada pela pessoa responsável" nos roadmaps das tarefas, em `markdown/roadmap.md` (8.6) e em `tasks/README.md`.

**Documentação** — revisada: nada além disso precisou mudar.

**Pendente** — FE-16 e FE-17 (aguardam o redesenho R.5 e R.6), INF-06 e INF-07 (pessoa responsável) e a promoção para `main`.

---

## 2026-12-09 — Painel de PRs: #33 a #36 em develop (RNF33)

**O que foi feito** — `markdown/pull-requests.md`: os PRs #34, #35 e #36 estavam como "a abrir", sem número, e o #33 como "aberto"; os quatro passaram a `em develop`, com número e link.

**Documentação** — nada além do painel precisou mudar.

**Pendente** — promoção de `develop` para `main` quando a pessoa responsável validar.

---

## 2026-12-09 — Regra: ao terminar qualquer rotina, atualizar a documentação

**O que foi feito** — nova regra no `CLAUDE.md` da raiz (em "Regras de trabalho" e no item 4 da definição de pronto) e na skill `fechar-tarefa` (seção 3 e checklist final): toda rotina termina com revisão do `README.md`, de `docs/`, dos `CLAUDE.md` e das ADRs, e o `history.md` diz o que foi atualizado ou que nada precisou mudar. Pedido da pessoa responsável, depois de o README e a arquitetura terem ficado defasados na BE-29.

**Decisões e ADRs** — sem ADR; é regra de processo.

**Arquivos principais** — `CLAUDE.md`, `.claude/skills/fechar-tarefa/SKILL.md`.

**Documentação** — os próprios arquivos acima.

**Pendente** — nada.

---

## 2026-12-09 — BE-29: revisão final da API (RNF12, RNF13, RNF16, RNF30)

**O que foi feito** — três verificações automáticas, sem mudar regra de negócio.
- **Mensagens x catálogo (RNF16):** `api/src/common/errors/catalog.spec.ts` e um teste em `web/src/lib/errors.test.ts` leem `docs/codigos-de-erro.md` e exigem o mesmo código, status e mensagem na API e no front, nos dois sentidos. Nenhuma divergência existia.
- **Desempenho (RNF12, RNF13):** `api/test/integration/performance.spec.ts` monta 500 usuários, 200 recursos e 10 dias de 1.000 reservas (10 mil) e exige menos de 1 s na lista de recursos, na agenda da semana, em minhas reservas e nas reservas da equipe. Todas passaram, sem índice novo.
- **Máscara de e-mail (RNF30):** a auditoria e o filtro de erro já mascaravam. O `JsonLogger` agora passa toda linha por `maskEmailsIn` como rede de segurança, com teste.

**Decisões e ADRs** — sem ADR. A máscara no logger é defesa extra e não substitui mascarar na origem. **Fecha** roadmap 8.2 (lado da API), 8.3 e 8.4 (lado da API); a parte de telas segue na FE-17.

**Arquivos principais** — `api/src/common/errors/catalog.spec.ts`, `api/src/common/logging/json-logger.ts` e o spec, `api/test/integration/performance.spec.ts`, `web/src/lib/errors.test.ts`.

**Documentação** — `README.md` (aviso de status e endereço do `/api/docs`), `docs/arquitetura.md` 5.6 (máscara no logger), `docs/adr/0009` (verificações transversais) e `api/CLAUDE.md`.

**Pendente** — telas: mensagens e e-mail mascarado (FE-17). Verificações: `make test-cov` (api 99,7%, web 99,3%) e integração 139 de 139.

---

## 2026-12-09 — FE-02: aviso de conta bloqueada vira componente compartilhado (RF80)

**O que foi feito** — `components/shared/BlockedNotice.tsx` (com teste) substitui o parágrafo repetido em `Home`, `NewReservationPage` e `ReservationPage`. Os três continuam cobertos pelos testes das telas. Também formatado o `AuditPage.tsx`, que escapou do Prettier no #31. Web: 218 testes, 99,3% de linhas.

**Decisões e ADRs** — sem ADR. Do card: filtro e confirmação já existem (`SelectField`, `ImpactConfirm`); **tabela não foi criada**, porque nenhuma tela nem requisito a usa (regra de não criar feature fora dos requisitos). **Fecha** a FE-02.

**Arquivos principais** — `web/src/components/shared/BlockedNotice.tsx` e o teste, as três telas acima.

**Pendente** — nada.

---

## 2026-12-09 — Contrato da API em /api/docs com Scalar, só em desenvolvimento (ADR 0012)

**O que foi feito** — `api/src/app.docs.ts` (`setupApiDocs`) serve o Scalar em `/api/docs` e o OpenAPI em `/api/docs/openapi.json` só quando `NODE_ENV=development`; em produção e em teste nenhuma rota existe. Dependências `@nestjs/swagger` e `@scalar/nestjs-api-reference`; o plugin do Swagger no `nest-cli.json` deriva os schemas dos DTOs. Conferido com a API compilada: `/api/docs` 200 e JSON com as rotas. `make test-integration` 134 de 134; cobertura da `api/` 99,7% de linhas.

**Decisões e ADRs** — segue a ADR 0012. O `@scarf/scarf` (dependência transitiva do Scalar) tem script de instalação com telemetria; o npm não o executou (`install-scripts` não aprovado) e fica assim. **Fecha** roadmap 8.5.

**Arquivos principais** — `api/src/app.docs.ts` e o spec, `api/src/main.ts`, `api/nest-cli.json`, `api/package.json`.

**Pendente** — `@ApiTags`/`@ApiResponse` nos controllers (a ADR pede) ainda não existem; sem eles as rotas aparecem sem agrupamento.
## 2026-12-09 — E2E dos UC31, UC04 e UC06 (UC31, UC04, UC06, UC28)

**O que foi feito** — `e2e/tests/users-teams.spec.ts`: o admin reenvia e cancela convite (UC31), convida um gerente e cria a equipe, promove e rebaixa um colaborador (UC04) e o coloca e remove da equipe (UC28, UC06). `acceptInvitation` foi para `steps.ts`. O teste do gerente ganhou 60 s de limite, pois estourava 30 s no celular com a carga paralela. `make test-e2e`: 18 de 18.

**Decisões e ADRs** — sem ADR. **Fecha** os E2E que faltavam em 3.9, 4.1 e 4.2 (BE-11, BE-13, BE-14, FE-04, FE-05, FE-06).

**Arquivos principais** — `e2e/tests/users-teams.spec.ts`, `steps.ts`, `manager.spec.ts`.
## 2026-12-09 — Auditoria: ação em português e timeout do main.test (UC23, RF45)

**O que foi feito** — a tela de auditoria mostra a ação em português (`ACTION_LABELS` e `actionLabel` em `labels.ts`; código desconhecido aparece como veio). Teste novo. O `main.test.tsx` ganhou timeout maior, pois estourava 5 s de forma intermitente.

**Decisões e ADRs** — sem ADR. **Fecha** roadmap 7.5 e FE-15.

**Arquivos principais** — `web/src/features/audit/labels.ts`, `AuditPage.tsx` e o teste, `web/src/main.test.tsx`.

**Também** — o E2E de auditoria (`admin.spec.ts`) passou a esperar "Recurso inativado".

**Pendente** — nada.
## 2026-12-09 — Definições: INF-06 e INF-07 manuais, BE-29 depois dos merges, FE-02 em PR à parte

**O que foi feito** — registradas em `markdown/plano-pendencias.md` as definições da pessoa responsável: INF-06 e INF-07 ela executa, e a IA só as lista como pendência; BE-29 abre PR novo depois do merge dos PRs #30 a #33; FE-02 é a próxima tarefa, em PR próprio, depois da confirmação do merge.

**Decisões e ADRs** — sem ADR.

**Arquivos principais** — `markdown/plano-pendencias.md`.

**Pendente** — merge dos PRs #30 a #33; depois FE-02, e em seguida BE-29.

---

## 2026-12-09 — Board reconciliado e plano das pendências documentadas

**O que foi feito** — os 21 cards em `em revisão` já estavam em `develop` (PRs #12, #15, #17 e seguintes) e passaram a `feito` nos `roadmap.md` e em `tasks/README.md`. Criado `markdown/plano-pendencias.md` com a ordem dos PRs das tarefas ainda abertas (7.5, E2E de UC04/UC06/UC31, FE-02, 8.1 a 8.6, INF-07).

**Decisões e ADRs** — sem ADR. Um PR por tarefa, a pedido da pessoa responsável; tarefas novas (R.5 a R.7) serão estruturadas em outra sessão.

**Arquivos principais** — `markdown/plano-pendencias.md`, `tasks/README.md`, `tasks/**/roadmap.md`.

**Pendente** — executar os PRs do plano.

---

## 2026-12-09 — Painel de PRs: promoção #28 de develop para main (RNF33)

**O que foi feito** — registrada em `markdown/pull-requests.md` a promoção `develop` → `main` (#28), que leva o redesenho visual e a R.8 (#21 a #27). O PR foi aberto a pedido da pessoa responsável, depois de ela validar a agenda no celular; o merge é dela.

**Decisões e ADRs** — sem ADR; segue a regra de promoção do CLAUDE.md.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — merge do #28; marcar os PRs de #21 a #27 como `em main` depois dele.

---

## 2026-12-09 — R.8 fechada: #25 e #26 em develop e celular conferido (RF22, RNF14, RNF33)

**O que foi feito** — registro de fechamento da R.8. O #26 (pt2) foi mergeado em `develop` (`5f00da1`) e a pessoa responsável conferiu e aprovou a agenda no celular. Atualizados: `tasks/ui/R8-*/roadmap.md` (status, PRs, conferência e fluxo do PR), `tasks/README.md`, `markdown/roadmap.md` (R.8 como feito) e `markdown/pull-requests.md` (#26 com número e em `develop`).

**Decisões e ADRs** — sem ADR. A conferência em celular é decisão da pessoa responsável, dada em conversa.

**Arquivos principais** — `tasks/ui/R8-calendario-agenda-timeline/roadmap.md`, `tasks/README.md`, `markdown/roadmap.md`, `markdown/pull-requests.md`.

**PR** — aberto como #27 para `develop`.

**Pendente** — `make test-cov` da `api/` e a integração, com o Postgres no ar; `calendar.tsx` e o idioma do navegador; timeout do `main.test.tsx`; achados menores do #24.

---

## 2026-12-09 — Agenda no celular: o período ganha a linha de cima (RNF14)

**O que foi feito** — no celular o título do período era espremido entre as setas pelo botão "Hoje" e pelos filtros Dia, Semana e Mês, e quebrava em duas linhas. Agora o bloco `‹ período ›` ocupa a linha inteira de cima (`w-full`) e "Hoje" e a visão descem para a linha de baixo; a partir de `sm` tudo continua numa linha só. O título do período usa 14px no celular (`text-sm`) e 16px a partir de `sm`. Um teste confere as classes da quebra e da fonte, já que o jsdom não avalia media query.

**Também** — o título abrevia o mês: "jan. de 2027" no mês e "seg., 04 de jan. de 2027" no dia (`formatMonth` e `formatShortDay` em `lib/date.ts`); `formatLongDay` segue por extenso nas outras telas.

**Decisões e ADRs** — sem ADR. **Pendente** — conferir a aparência em celular real.

**Arquivos principais** — `web/src/components/shared/agenda/Agenda.tsx` e `Agenda.test.tsx`.

---

## 2026-12-09 — R.8 pt2 fechada: vitrine, contraste, roadmaps e verificações (RF22, RNF14, RNF32, RNF33)

**O que foi feito** — etapa 4: `/componentes` ganhou `StatusBadge` (quatro estados e o desconhecido), `AgendaCalendar` e a linha do tempo de avisos, com três testes; `contrast.test.ts` ganhou os pares do chip da agenda; botão "Hoje" em contorno (`outline`); registro nos roadmaps de FE-09, FE-10, FE-13, da R.8, geral e do índice. Verificações: lint e tipos passam; cobertura do `web` 99,3% de linhas e 96,7% de ramos; `make test-e2e` 16 de 16 (UC13 e UC22 em desktop e celular), depois de uma rodada com 1 timeout intermitente no UC26 do celular.

**Decisões e ADRs** — sem ADR. A conferência visual em celular fica com a pessoa responsável. `make test-cov` completo falhou só porque a integração da `api/` precisa do Postgres do `docker compose up -d db`, que não estava no ar; esta tarefa não toca a `api/`.

**Arquivos principais** — `web/src/features/preview/components/ComponentesPage.tsx` e o teste, `web/src/theme/contrast.test.ts`, `web/src/components/shared/agenda/Agenda.tsx`, roadmaps em `tasks/` e `markdown/`.

**Pendente** — conferência visual em celular; `main.test.tsx` (timeout conhecido, tarefa própria); atualizar a linha do PR no painel quando o pt2 abrir PR.

---

## 2026-12-09 — Agenda no estilo Google Agenda: grade de horas, chips no mês e mês controlado (RF22, RNF14)

**O que foi feito** — a `Agenda` deixa de empilhar cartões no dia (que esticavam a altura com várias reservas). Semana e dia viram grade de horas (3 rem por hora, faixa visível = funcionamento da semana, ampliada se a ocupação pedir), com as ocupações posicionadas pelo horário e as sobrepostas lado a lado em colunas (`placeOn`, `minutesOn` em `occupation.ts`); horas fora do funcionamento apagadas; semana rola na horizontal no celular. O mês mostra até 2 chips neutros (selo de horário + nome) e "+N mais" que abre o dia. O cartão da reserva é neutro (substitui o laranja primário). `AgendaCalendar` passou a mês controlado (`month`/`onMonthChange`), sem remontar, o que preserva o foco do teclado.

**Decisões e ADRs** — decisão do responsável em conversa; sem ADR. Reservas de dia inteiro não ampliam a faixa de horas. `make check` e E2E não rodaram; só `main.test.tsx` falhou (timeout já conhecido).

**Arquivos principais** — `web/src/components/shared/agenda/Agenda.tsx`, `occupation.ts`, `AgendaCalendar.tsx` e os testes ao lado.

**Pendente** — conferência visual em celular, E2E (UC13/UC22), vitrine (etapa 4), roadmaps FE-09/FE-10/FE-13, atualizar `tasks/ui/R8-*/roadmap.md`.

---

## 2026-12-09 — Agenda pt2: hoje com anel, reserva em laranja primário e "Hoje" sempre visível (RF22, RNF14)

**O que foi feito** — na `Agenda`: o dia de hoje deixa o fundo laranja translúcido e ganha fundo de cartão com anel `ring-primary`; o cartão interno de cada reserva (hora e nome) passa a `bg-primary` com `text-primary-foreground` (antes branco com texto preto); a barra fica `‹ período ›` agrupada, com o botão "Hoje" sempre visível, desligado quando o período exibido já inclui hoje; no celular o título ocupa a linha entre as setas e a visão vai para a linha de baixo. Três testes novos.

**Decisões e ADRs** — decisão do responsável em conversa. Texto branco sobre `#FB7B52` já é exceção de contraste declarada em `contrast.test.ts` (2026-12-09). Sem ADR.

**Arquivos principais** — `web/src/components/shared/agenda/Agenda.tsx`, `Agenda.test.tsx`, `markdown/history.md`.

**Pendente** — conferência visual em celular, E2E de UC13/UC22, `make check`, foco do teclado no `AgendaCalendar`, vitrine (etapa 4).

---

## 2026-12-09 — Testes da `Agenda` e do `StatusBadge` após a revisão do #25 (RF22, RNF14)

**O que foi feito** — dos achados da revisão automática do #25, dois foram tratados. (1) `Agenda.test.tsx` ganhou testes do que a etapa 2 acrescentou sem cobertura própria: o mês lista todo dia aberto sem reserva como "Livre" (cinco segundas-feiras na grade de jan/2027, nenhuma em dia fechado nem em dia com reserva) e só o dia de hoje recebe `aria-current="date"` (relógio fixado com `vi.useFakeTimers` só para `Date`). (2) `StatusBadge.test.tsx` ganhou o caso de textos que existem em `Object.prototype` (`constructor`, `toString`, `__proto__`).

**Decisões e ADRs** — o achado do `StatusBadge` era um falso positivo: o selo já cai em "Status desconhecido" nesses casos, porque `entry?.label` e `entry?.className` ficam `undefined` e o `??` usa o texto e a cor neutros. Confirmado com o teste novo passando sem mudança no código; por isso o componente não foi alterado, e o teste fica como proteção contra regressão. Os dois achados de `components/ui/calendar.tsx` (`formatMonthDropdown` e `data-day` dependem do idioma do navegador) não foram mexidos, por ser arquivo gerado pelo Shadcn que o `web/CLAUDE.md` proíbe editar à mão; ficam para o pt2 junto do foco do teclado no `AgendaCalendar`.

**Arquivos principais** — `web/src/components/shared/agenda/Agenda.test.tsx`, `web/src/components/shared/StatusBadge.test.tsx`, `markdown/history.md`, `tasks/ui/R8-calendario-agenda-timeline/roadmap.md`.

**Pendente** — no pt2: foco do teclado no `AgendaCalendar` (mês controlado) e decidir o tratamento de `calendar.tsx`.

---

## 2026-12-09 — PR #25 retargetado para `develop`; o restante da R.8 vai no pt2

**O que foi feito** — o #24 foi mergeado em `develop` (`aa5aec0`), então o #25 passou de `refactor/componentes-globais` para `develop`; o diff contra `develop` traz só o trabalho da R.8, sem conflito. A branch foi publicada com as etapas 2 e 3. Decidido: o #25 fecha as etapas 1 a 3, e a etapa 4 (vitrine e registro em FE-09, FE-10 e FE-13) e as verificações de E2E, contraste e celular seguem num segundo PR (pt2) da mesma feature. Painel de PRs atualizado.

**Decisões e ADRs** — dividir a R.8 em dois PRs para o #25 ser revisado e mergeado sem esperar a vitrine. Sem ADR.

**Arquivos principais** — `markdown/pull-requests.md`, `markdown/history.md`.

**Pendente** — revisão do #25 e merge pela pessoa responsável; abrir a branch do pt2 a partir de `develop` depois do merge.

---

## 2026-12-09 — Documentado o que falta da R.8 (card e roadmap da tarefa)

**O que foi feito** — criada a pasta `tasks/ui/R8-calendario-agenda-timeline/` com `card.md` (o quê, por quê, fora do escopo e critério de pronto) e `roadmap.md` (etapas 1 a 3 feitas; etapa 4, verificações que ainda não rodaram, pendências conhecidas e fluxo do PR). A R.8 entrou no índice de `tasks/README.md` e a linha dela em `markdown/roadmap.md` aponta para o roadmap da tarefa. Sem mudança de código.

**Decisões e ADRs** — o que falta foi separado em quatro grupos: etapa 4 (vitrine `/componentes` e registro em FE-09, FE-10 e FE-13), verificações não executadas (`make check`, `make test-e2e`, contraste dos pares novos, conferência em celular), pendências já conhecidas (timeout do `main.test.tsx`, achados menores do #24) e fluxo do PR (push, painel, rebase após o #24). Nenhum item novo de funcionalidade. Sem ADR.

**Arquivos principais** — `tasks/ui/R8-calendario-agenda-timeline/card.md`, `tasks/ui/R8-calendario-agenda-timeline/roadmap.md`, `tasks/README.md`, `markdown/roadmap.md`, `markdown/history.md`.

**Pendente** — tudo o que está listado no roadmap da tarefa.

---

## 2026-12-09 — Calendário, etapa 3: timeline de notificações no bento (R.8)

**O que foi feito** — `NotificationsPage` (UC22, RF43, RNF33) passa a mostrar um cartão bento por dia (`BentoCard`, no lugar de `Section`) e cada aviso como um ponto numa linha do tempo vertical: ponto cheio na cor de marca quando não lido, apagado quando lido. O estado não depende só da cor, porque o item mantém o texto "Não lida:" para leitor de tela. `NotificationItem` não mudou, pois o sininho também o usa. Commitada pelo `ae9d81d`, de outra sessão na mesma pasta; esta entrada substitui a dela, que dizia que os testes não rodaram. Typecheck, lint e 198 testes passam (cobertura 99,41% linhas, 96,85% ramos). Novo teste em `Notifications.test.tsx` para o estado do ponto; os de agrupamento por dia, link da reserva e marcar como lida seguem passando.

**Decisões e ADRs** — sem ADR nova; segue a ADR 0015.

**Arquivos principais** — `web/src/features/notifications/components/NotificationsPage.tsx`, `Notifications.test.tsx`, `markdown/roadmap.md`.

**Pendente** — etapa 4 (vitrine e registro em FE-09, FE-10 e FE-13).

---

## 2026-12-09 — Calendário, etapa 2: agenda do recurso no bento com seletor de data (R.8)

**O que foi feito** — `ResourceAgendaPage` passou a usar cartões bento: "Recurso" (dados e botão Reservar), "Escolher data" e "Agenda" (UC13, RF22, RNF14, RNF33). Novo `AgendaCalendar` (`components/shared/agenda/`) envolve o `Calendar` do Shadcn em português e troca o dia como `AAAA-MM-DD` por `lib/date.ts`, sem mudar de dia por fuso; remonta ao mudar o mês por fora (botão "Hoje"). `Agenda`: dias sem borda, com superfície (hoje em destaque, fechado apagado), reservas em cartão, e no mês do celular todos os dias aparecem, os livres em linha compacta com "Livre". O estado da reserva sai do nome do link e vai num `StatusBadge` ao lado (era "(aguardando aprovação)"). Testes: novo `AgendaCalendar.test.tsx` (mês em português, dia selecionado, retorno `AAAA-MM-DD` no dia 31, acompanhar mês) e `ReservationsPage.test.tsx` ajustado ao selo. typecheck e lint do `web` ok (`make check` completo não rodou aqui); 197 testes, cobertura 99,41% linhas e 96,84% ramos.

**Decisões e ADRs** — sem ADR nova (ADR 0011 prevê o `Calendar`). Permissões do projeto: `.claude/settings.json` ganhou `npm --prefix web|api|e2e run:*`, para rodar os scripts sem `npx`, que dispara o aviso de caminho calculado da trava `blockReadsOutsideWorkingDirectories`; a trava do usuário não foi alterada.

**Arquivos principais** — `web/src/components/shared/agenda/AgendaCalendar.tsx`, `AgendaCalendar.test.tsx`, `Agenda.tsx`, `web/src/features/reservations/components/ResourceAgendaPage.tsx`, `ReservationsPage.test.tsx`, `.claude/settings.json`, `markdown/roadmap.md`, `markdown/pull-requests.md`.

**Pendente** — etapa 3 (timeline de notificações) e 4 (vitrine e registro em FE-09, FE-10 e FE-13). `src/main.test.tsx` estoura o timeout de 5 s quando a suíte inteira roda com cobertura (passa isolado e com `--testTimeout=30000`); não foi alterado aqui.

---

## 2026-12-09 — PR #25 aberto para o calendário, agenda e timeline

**O que foi feito** — aberto o PR #25 (`refactor/ui-calendario-timeline`), empilhado sobre `refactor/componentes-globais` (#24). O painel de PRs passa a apontar para o número. Sem mudança de código.

**Decisões e ADRs** — sem ADR; o PR é de escopo e registro.

**Arquivos principais** — `markdown/pull-requests.md`, `markdown/history.md`.

**Pendente** — revisão do #25; implementar R.8; rebasear em `develop` quando o #24 for mergeado.

---

## 2026-12-09 — Branch do calendário, agenda e timeline (R.8), empilhada no #24

**O que foi feito** — criada a branch `refactor/ui-calendario-timeline` a partir de `refactor/componentes-globais`, para ajustar calendário, agenda do recurso e timeline de notificações no bento sem esperar a revisão do #24. A tarefa R.8 entrou no roadmap do redesenho. Nenhum código foi alterado ainda.

**Decisões e ADRs** — empilhada no #24 e não em `develop`, para não ficar atrasada em relação ao redesenho; ao mergear o #24, a branch é rebaseada em `develop`. Sem ADR nova: o escopo segue a ADR 0015.

**Arquivos principais** — `markdown/roadmap.md`, `markdown/pull-requests.md`, `markdown/history.md`.

**Pendente** — implementar R.8 (calendário em `components/shared/agenda/`, `ResourceAgendaPage`, timeline em `NotificationsPage`); aguardar a revisão e o merge do #24.
## 2026-12-09 — Calendário, etapa 1: selo de estado e conversão de datas do calendário (R.8)

**O que foi feito** — base da frente R.8 (RF22, RNF14). Componente `StatusBadge` (`components/shared/StatusBadge.tsx`) mostra o estado da reserva em português com os tokens `status-*`: Pendente, Confirmada, Recusada e Cancelada; estado desconhecido aparece neutro. Em `lib/date.ts`, `dayToDate` e `dateToDay` convertem o dia `AAAA-MM-DD` de/para o `Date` do calendário, usando componentes locais e não UTC, para o dia não mudar. Novo `lib/date.test.ts` cobre a virada de mês, o dia 31, o fuso de Brasília e a validação de datas. Calendário do Shadcn (`components/ui/calendar.tsx`) com `react-day-picker` 10.0.2.

**Decisões e ADRs** — o `calendar` foi gerado a partir do próprio registro do Shadcn (`shadcn view calendar`), porque a CLI falhou ao reinstalar dependências (`EALLOWSCRIPTS`). O único ajuste é o import de `button`, que aponta para `@/components/ui/button`, o alias do projeto. Sem ADR nova: a ADR 0011 já prevê o `Calendar`.

**Arquivos principais** — `web/src/components/shared/StatusBadge.tsx`, `web/src/components/shared/StatusBadge.test.tsx`, `web/src/lib/date.ts`, `web/src/lib/date.test.ts`, `web/src/components/ui/calendar.tsx`, `web/package.json`, `web/package-lock.json`.

**Pendente** — etapas 2 (agenda no bento com seletor de data), 3 (timeline de notificações) e 4 (vitrine e registro nas tarefas FE-09, FE-10 e FE-13) da R.8.

---

## 2026-12-09 — Correções da revisão do #24 (menu no celular, contorno de campo, contraste)

**O que foi feito** — correções da revisão automática do #24. E2E: `open()` e um novo `signOut()` em `e2e/tests/steps.ts` abrem o menu em folha quando a tela é menor que `lg`, e os testes de saída (`uc01-login`, `collaborator`) usam o helper, para o celular (RNF14). Menu: tocar no nome "Falqon" dentro da folha agora fecha o menu; a folha ganhou botão "Fechar menu" próprio (o do Shadcn trazia "Close" em inglês), e Escape fecha. Campos: voltam a ter contorno visível (`border-input`, `#8f8f8f`, 3:1 sobre branco), no lugar do fundo cinza sem borda, que não identificava o controle (WCAG 1.4.11). Contraste: o teste passa a conferir o texto laranja de link sobre o cartão (`card|primary`, exceção registrada) e os contornos de campo (3:1). Docs: RNF32 reescrito para o que o teste cobre; R.4 aponta para o #24; linha do #21 com a tabela corrigida.

**Decisões e ADRs** — contorno de campo com 3:1 em vez de exceção, por decisão de acessibilidade: o contorno é o que identifica o controle. O texto laranja de link entra como exceção, como consequência da exceção já registrada do laranja. Sem ADR nova.

**Arquivos principais** — `web/src/components/shared/AppShell.tsx`, `web/src/components/shared/AppShell.test.tsx`, `web/src/components/shared/Field.tsx`, `web/src/components/shared/SelectField.tsx`, `web/src/theme/palette.ts`, `web/src/theme/contrast.test.ts`, `e2e/tests/steps.ts`, `e2e/tests/uc01-login.spec.ts`, `e2e/tests/collaborator.spec.ts`, `docs/requisitos.md`, `markdown/roadmap.md`, `markdown/pull-requests.md`.

**Pendente** — o E2E completo não foi executado aqui (precisa do ambiente com Docker); `make test-e2e` fica como verificação do PR. Achados menores ainda abertos: testes de `Field`, `SelectField`, `Page`/`Section` e `QueryList` sem arquivo próprio; asserções de classe no `BentoCard`; ordem dos RNF32 e RNF33 na tabela.

---

## 2026-12-09 — PR #24 junta o redesenho em `develop` (etapas 1 e 2)

**O que foi feito** — o #21 foi mesclado em `develop` antes de a etapa 2 e a documentação entrarem; o #22 foi mesclado na branch `refactor/componentes-globais`, não em `develop`. Para corrigir isso, `refactor/componentes-globais` incorporou `develop` (merge `799f523`, sem conflitos) e foi publicada sem force-push. Aberto o PR #24 para `develop`, com as etapas 1 e 2 e a documentação. Verificação antes da publicação: lint, typecheck e 179 testes passando, com cobertura de 99,49% em linhas e 96,93% em ramos.

**Decisões e ADRs** — nenhuma decisão nova; o PR junta o que já foi decidido (ADR 0015, RNF32, RNF33).

**Arquivos principais** — `markdown/pull-requests.md`, `markdown/history.md`.

**Pendente** — revisão e merge do #24; a etapa 3 (telas) e os itens R.5 a R.7 do roadmap continuam pendentes.

---

## 2026-12-09 — Documentação do redesenho: ADR 0015, RNF32 e RNF33, arquitetura e roadmap

**O que foi feito** — registrada a decisão de identidade visual (ADR 0015, aceita): tema em TypeScript, Inter self-hosted, só modo claro, laranja como cor de marca com as duas exceções de contraste, layout bento com cartão sem borda e sidebar. Novos requisitos: RNF32 (contraste WCAG AA com exceções registradas no teste) e RNF33 (layout consistente entre telas). `docs/arquitetura.md` ganhou a linha de ícones (lucide-react) e a regra de tema e layout do front. `markdown/roadmap.md` ganhou a seção "Redesenho visual (ADR 0015)" com as tarefas R.1 a R.7 e seus status.

**Decisões e ADRs** — ADR 0015 criada e indexada em `docs/adr/README.md`. Os RNF32 e RNF33 são novos e foram decididos pelo responsável ao aprovar o plano; eles entram em `docs/requisitos.md` na seção de interface. Não há mudança de regra de negócio nem de modelagem.

**Arquivos principais** — `docs/adr/0015-identidade-visual-bento-e-sidebar.md`, `docs/adr/README.md`, `docs/requisitos.md`, `docs/arquitetura.md`, `markdown/roadmap.md`.

**Pendente** — tarefas R.5 a R.7 do roadmap (wrappers Shadcn nos painéis, telas em bento, toast); revisão do PR #21 e do PR #22; decisão do responsável sobre a cor de marca, para revisitar a ADR 0015 se mudar.

---

## 2026-12-09 — PR #22 aberto para a etapa 2 do redesenho

**O que foi feito** — aberto o PR #22 (`refactor/ui-fase-2-estrutura-compartilhada`), empilhado sobre `refactor/componentes-globais` (#21). O painel de PRs passa a apontar para o número. Sem mudança de código nesta entrada.

**Decisões e ADRs** — o PR é empilhado porque a etapa 2 depende do `BentoCard` da etapa 1; ao mergear o #21, a branch é rebaseada em `develop`.

**Arquivos principais** — `markdown/pull-requests.md`, `markdown/history.md`.

**Pendente** — revisão e merge do #21 e do #22; rebase do #22 em `develop`; etapa 3 (telas) e documentação.

---

## 2026-12-09 — Estrutura compartilhada: sidebar, Page/Section em cartão e campos sem borda (etapa 2 do redesenho)

**O que foi feito** (RNF14, RNF02) — o `AppShell` vira sidebar fixa no desktop (`lg+`) com ícones decorativos e botão "Sair" no rodapé; no celular a navegação abre numa folha (`Sheet`) pelo botão "Abrir menu". A barra superior passa a levar as ações (sininho) uma única vez, em qualquer tamanho. A lista de navegação continua `nav aria-label="Principal"` com a mesma ordem e texto dos links, então os testes de menu por perfil seguem valendo. `Page` ganha largura de 6xl e `Section` vira um `BentoCard`, mantendo o nome da região. `QueryList` perde a borda externa, ganha hover suave e mostra `Skeleton` no carregamento, mantendo o texto "Carregando…". `Field` e `SelectField` passam a ter fundo preenchido, sem borda, com foco em anel.

**Decisões e ADRs** — o `<select>` nativo continua sendo o campo de seleção (troca por Radix quebraria `selectOptions` em muitos testes sem ganho funcional). O menu do celular é o `Sheet` do Shadcn. Sem ADR nesta etapa; a ADR 0015 segue pendente na etapa 0 de documentação.

**Arquivos principais** — `web/src/components/shared/AppShell.tsx`, `web/src/components/shared/AppShell.test.tsx`, `web/src/components/shared/Page.tsx`, `web/src/components/shared/QueryList.tsx`, `web/src/components/shared/Field.tsx`, `web/src/components/shared/SelectField.tsx`.

**Pendente** — ações no cabeçalho de `Page` (não foi necessário nesta etapa); painéis feitos à mão (`InfoTip`, `NotificationBell`, `TeamChangeDialog`, `ImpactConfirm`) ainda não foram trocados pelos wrappers Shadcn; `PeoplePicker`, `Agenda` e `BusinessHoursForm` ainda têm `<button>`/`<input>` crus; etapa 3 (telas) e documentação.

---

## 2026-12-09 — Cartão bento sem borda, sombra de camada e título como heading (etapa 1 do redesenho)

**O que foi feito** (RNF14, RNF15) — o cartão `BentoCard` deixa de ter borda: o contraste vem do fundo da página e de uma sombra suave em duas camadas (`--shadow-card`). O título passa a ser `<h2>` real, mantendo o nome acessível da região. Há quatro superfícies (`default`, `muted`, `highlight`, `transparent`); `highlight` é um gradiente suave de cor de marca com texto escuro, para não depender do laranja com texto branco. O respiro interno é um padrão único (`BENTO_PADDING`, `p-5 sm:p-6`), usado pelo cartão. Novo token `canvas` (`#f4f4f5`, fundo da página) com par de contraste testado. Raio de cantos reduzido de `0.625rem` para `0.375rem`, quase quadrado.

**Decisões e ADRs** — decisões do responsável em 2026-12-09 para o visual: cartão sem borda, superfícies sólidas, em gradiente ou transparentes, sombra de camada, cantos quase quadrados e respiro padrão. A ADR 0015 e o requisito de layout ficam para a etapa 0 de documentação. Sem ADR nesta etapa.

**Arquivos principais** — `web/src/components/shared/bento/BentoCard.tsx`, `web/src/components/shared/bento/BentoCard.test.tsx`, `web/src/theme/palette.ts`, `web/src/theme/palette.test.ts`, `web/src/theme/contrast.test.ts`, `web/src/index.css`.

**Pendente** — etapa 2 (estrutura compartilhada: `Page`, `Section`, `QueryList`, sidebar no `AppShell`, campos sem borda) e etapa 3 (telas por área). Documentação (ADR 0015, requisitos, roadmap) ainda não atualizada.

---

## 2026-12-09 — Componentes Shadcn, grade bento, favicon e vitrine (fase 1 do redesenho)

**O que foi feito** (RNF14, RNF15) — instalados pela CLI do Shadcn os componentes que faltavam: `card`, `badge`, `dialog`, `alert-dialog`, `select`, `table`, `tabs`, `skeleton`, `dropdown-menu`, `sheet`, `tooltip`, `popover`, `separator`. Criados os primitivos da grade bento em `components/shared/bento/`: `BentoGrid` (1 coluna no celular, 2 a partir de `sm`, 4 a partir de `lg`) e `BentoCard` (tamanhos `sm`, `wide`, `tall` e `lg`, com título acessível, ação opcional no cabeçalho e região nomeada). Adicionado `web/public/favicon.svg` (quadrado laranja com "F") e `theme-color` no `index.html`. A vitrine `/componentes` ganhou a seção "Grade bento".

**Decisões e ADRs** — o toast (`sonner`) ficou de fora: a CLI tentou instalar `sonner` e `next-themes`, e o npm do ambiente recusou a instalação com `EALLOWSCRIPTS`; fica para depois. `lucide-react` entrou como dependência nova, porque os componentes gerados pelo Shadcn importam ícones dele (`components.json`, `iconLibrary: lucide`). O `button.tsx` e o `input.tsx` não foram sobrescritos pela CLI, então mantêm os ajustes de tema. Sem ADR nova nesta etapa.

**Arquivos principais** — `web/src/components/ui/` (componentes gerados), `web/src/components/shared/bento/BentoGrid.tsx`, `web/src/components/shared/bento/BentoCard.tsx`, `web/src/components/shared/bento/BentoCard.test.tsx`, `web/src/features/preview/components/ComponentesPage.tsx`, `web/public/favicon.svg`, `web/index.html`, `web/package.json` (nova dependência `lucide-react`).

**Pendente** — toast (`sonner`) quando o npm do ambiente permitir a instalação; os componentes gerados ainda trazem classes `dark:` (código morto, app só claro); ADR 0015 e requisito de contraste em `docs/requisitos.md`; decisão sobre o laranja de marca (ver entrada de contraste); substituição do `bg-black/50` do overlay em `TeamChangeDialog.tsx`; fase 2 (layout e autenticação) e fase 3 (telas) ainda não começaram.

---

## 2026-12-09 — Tokens de estado e verificação de contraste WCAG AA (com exceção do laranja) (`web/src/theme/`)

**O que foi feito** (RNF14, acessibilidade) — a paleta ganha os tokens de sinal `success`, `warning` e `info`, os tokens dos estados de reserva (`status-pending`, `status-confirmed`, `status-refused`, `status-cancelled`) e `destructive-foreground`, cada um com seu par de texto. Todos são mapeados no `@theme` de `index.css`. Um novo módulo `web/src/theme/contrast.ts` calcula a razão de contraste WCAG, e `contrast.test.ts` exige no mínimo 4.5:1 em todos os pares fundo/texto da paleta, salvo as duas exceções acima. O teste foi confirmado contra os valores antigos, que reprovavam: laranja com texto claro 2.50:1, `#FC9E42` com branco 2.08:1, `#E35252` com branco 3.75:1 e `muted-foreground` 4.35:1.

**Decisões e ADRs** — texto branco sobre a primária laranja (`#FB7B52`, 2.61:1) e a secundária (`#FC9E42`) fica abaixo de AA por decisão do responsável; o teste lista essas duas exceções explicitamente (`KNOWN_BELOW_AA`) e reprova qualquer outro par abaixo de 4.5:1. Pendente: decidir o laranja de marca (escurecer ou aceitar) e registrar isso no requisito de contraste. `destructive` foi escurecido para `#c53030` e `muted-foreground` para `#6b6b6b`. Os `dark:` mortos de `components/ui/button.tsx` e `input.tsx` foram removidos (o app é só claro) e `text-white` virou `text-destructive-foreground`. A ADR de identidade visual (0015) fica para a fase de documentação do redesenho.

**Arquivos principais** — `web/src/theme/palette.ts`, `web/src/theme/palette.test.ts`, `web/src/theme/contrast.ts`, `web/src/theme/contrast.test.ts`, `web/src/index.css`, `web/src/components/ui/button.tsx`, `web/src/components/ui/input.tsx`.

**Pendente** — ADR 0015 e requisito de contraste em `docs/requisitos.md`; componentes Shadcn (card, badge, dialog, select, table, toast etc.); primitivos bento em `components/shared/bento/`; logo e favicon; atualização da vitrine `/componentes`; substituição do `bg-black/50` do overlay em `TeamChangeDialog.tsx`. Tudo isso segue o plano aprovado em `/home/pascal/.claude/plans/`.

---

## 2026-12-09 — Fonte Inter global e configuração de tipografia (`web/src/theme/typography.ts`)

**O que foi feito** (RNF14) — a fonte Inter passa a valer em todo o app. Ela é hospedada no próprio front pelo pacote `@fontsource-variable/inter` (importado em `typography.ts`), sem chamada a CDN de terceiros. A família e as reservas ficam num único arquivo, `web/src/theme/typography.ts`, no mesmo formato de `palette.ts`: `TYPOGRAPHY`, `typographyCss()` e `applyTypography()`, chamado no boot em `main.tsx`. O `@theme` de `index.css` mapeia `--font-sans` para `--font-app`, então as classes `font-sans` e o `body` do Tailwind usam a Inter.

**Decisões e ADRs** — fonte self-hosted em vez de Google Fonts, para não expor o IP do usuário a terceiros e não depender de rede externa. Sem ADR.

**Arquivos principais** — `web/src/theme/typography.ts`, `web/src/theme/typography.test.ts`, `web/src/index.css`, `web/src/main.tsx`, `web/package.json` (nova dependência `@fontsource-variable/inter`).

**Configurado depois** — `TYPOGRAPHY.features` liga o recurso OpenType `cv11` (a de um andar) no corpo do app, via `--font-features` e `font-feature-settings` no `body` de `index.css`; lista vazia volta ao padrão da fonte. Pesos não foram restringidos: a Inter variável já traz todos (100 a 900).

**Pendente** — nenhum nesta entrada.

---

## 2026-12-09 — Schema da paleta de cores (`web/src/theme/palette.ts`)

**O que foi feito** (RNF14) — as cores do tema saíram do `index.css` e passam a ficar num único arquivo, `web/src/theme/palette.ts`. Ele tem a lista fechada dos 18 tokens do Shadcn, só para o modo claro (o app não terá modo escuro por enquanto), mais o raio base. Os valores atuais são os mesmos de antes; trocar a paleta é editar esse arquivo. `applyPalette()` gera o CSS e o coloca numa tag `<style id="falqon-palette">`, chamada no boot em `main.tsx`. Sem modo escuro: a decisão é simplificar por enquanto.

**Decisões e ADRs** — o tema fica em TypeScript para que o compilador acuse token faltando. O `@theme` do `index.css` continua mapeando as variáveis para as classes do Tailwind. Sem ADR.

**Arquivos principais** — `web/src/theme/palette.ts`, `web/src/theme/palette.test.ts`, `web/src/index.css`, `web/src/main.tsx`.

**Pendente** — definir as cores de marca e de estado (sucesso, aviso, estados de reserva); a verificação de contraste WCAG AA ainda não existe.

---

## 2026-12-09 — Página de preview dos componentes globais (`/componentes`)

**O que foi feito** — nova rota `/componentes` com a vitrine dos componentes de uso global: botões, campos (`Field`, `SelectField`, `Input`, `Label`), mensagem de erro (`ErrorAlert`), ajuda (`InfoTip`), lista com os quatro estados (`QueryList`), confirmação de impacto (`ImpactConfirm`), agenda (`Agenda`) e moldura da área logada (`AppShell`). Os dados são fixos e a página não chama a API. Sem RF/UC: ferramenta de desenvolvimento para ver os componentes isolados. Testes em `ComponentesPage.test.tsx` cobrem os oito grupos, os quatro estados da lista, a confirmação, a agenda e o 404 fora de desenvolvimento.

**Decisões e ADRs** — a rota só responde com `import.meta.env.DEV` verdadeiro; em build de produção ela cai no 404 da aplicação. A rota fica fora de `_app`, então abre sem sessão. Sem ADR.

**Arquivos principais** — `web/src/routes/componentes.tsx`, `web/src/features/preview/components/ComponentesPage.tsx`, `web/src/features/preview/components/ComponentesPage.test.tsx`.

**Pendente** — a página não entra no `make up` (imagem de produção do Nginx); para ver, rodar `npm --prefix web run dev` e abrir `http://localhost:5173/componentes`. Os componentes de `features/` (sininho, pop-up de equipe) ficam de fora por dependerem de sessão e da API.
---

## 2026-12-09 — Início da alteração dos componentes globais React

**O que foi feito** — branch `refactor/componentes-globais` aberta a partir de `develop` para alterar os componentes globais do front (`web/src/components/shared/` e, pela CLI do Shadcn, `web/src/components/ui/`). Esta entrada abre o PR como ponto de partida; a mudança concreta ainda não foi definida. Sem UC/RF: é refatoração de componentes já existentes.

**Decisões e ADRs** — `components/ui/` continua sendo gerado pela CLI do Shadcn (`web/CLAUDE.md`), então qualquer ajuste ali entra pela CLI ou por componente em `shared/` que o envolva. Sem ADR.

**Arquivos principais** — `markdown/history.md`, `markdown/pull-requests.md`.

**Pendente** — definir quais componentes globais mudam e o que muda em cada um; cada mudança precisa de teste com React Testing Library (ADR 0009) e de atualização de `web/CLAUDE.md` se a convenção mudar.

---

## 2026-12-09 — Correções da revisão do PR #19 (versão piloto)

**O que foi feito** (RF46, RNF29, RNF30, RNF31) — corrigidos os pontos da revisão por subagente. `get-account` do admin passa a usar o admin do seed (`SEED_ADMIN_EMAIL`), e não o primeiro admin que aparecer. O log do limite excedido só mascara valor com formato de e-mail; outro texto no campo vira `***`, para uma senha digitada no lugar errado não aparecer. O `ErrorFilter` deixa de registrar o 429, que passa a ter uma linha só, a do `RateLimitGuard`. Testes novos: cada escopo do limite de login, perfil sem escopo, e-mail inválido, erro que não é de limite, e `get-account` (papéis, produção, conta ausente, papel mudado, variável ausente, sem escrita). O teste do `seed-dev` esperava `[7, 2, 2, 6]` e já falhava com os dados novos do PR; agora espera `[8, 2, 2, 11]`.

**Decisões e ADRs** — o IP continua no log, porque é a chave do contador e sem ele o registro não diz de onde veio o bloqueio. A lista de negações do `.claude/settings.json` ganhou `.env.bak`, `.env.backup`, `.env.staging` e `.env.*.bak`; o padrão genérico `.env.*` não volta, porque a negação vence a permissão e bloquearia o `.env.example`. Nova tarefa 8.7 no roadmap, `feito`. Sem ADR.

**Arquivos principais** — `api/src/common/rate-limit/`, `api/src/common/errors/error.filter.ts`, `api/prisma/get-account.ts`, `api/test/integration/seed.spec.ts`, `.claude/settings.json`, `markdown/roadmap.md`, `markdown/pull-requests.md`.

**Pendente** — o contador de login ainda conta logins bem-sucedidos. O aviso "a senha já foi trocada" do `get-account` olha só `mustChangePassword` e erra para as contas de teste. Dois pontos pré-existentes, fora do PR: a chave `email:undefined` quando o pedido não traz e-mail, e o `console.error(error)` completo no fim do `seed-dev.ts`.

---

## 2026-12-09 — Log técnico do limite de requisições excedido

**O que foi feito** (RNF29, RNF30, arquitetura 6.1) — quando um limite de requisições estoura, o `RateLimitGuard` grava uma linha `rate limit exceeded` no log técnico, com o perfil da rota, o escopo do contador que estourou (`ip+email`, `ip`, `email` ou `default`), o limite, a janela, o IP e o e-mail mascarado. Senha, token e corpo do pedido não entram. A recusa continua igual para o cliente (429, `RATE_LIMITED`). Diagnóstico feito no caso do colaborador: o contador de login é por IP + e-mail e conta também logins bem-sucedidos.

**Decisões e ADRs** — sem ADR. Pedido explícito do dono do projeto para registrar esses casos. O IP entra no log porque é a chave do contador; o e-mail só aparece mascarado.

**Arquivos principais** — `api/src/common/rate-limit/rate-limit.ts`, `api/src/common/rate-limit/rate-limit.spec.ts`.

**Pendente** — o contador de login ainda conta tentativas bem-sucedidas. A correção (contar só `INVALID_CREDENTIALS`) não foi feita e precisa de decisão.

---

## 2026-12-09 — Sincroniza o `.env.example` com as variáveis lidas pela API

**O que foi feito** — conferidas as variáveis lidas pela API (`api/src/config/env.validation.ts` e `config.get`) contra o `.env.example`. Faltavam `THROTTLE_LOGIN_IP_LIMIT` e `THROTTLE_LOGIN_EMAIL_LIMIT`, que entraram no exemplo. No `.env` local, acrescentadas as chaves que faltavam: `JWT_SECRET` (valor aleatório de 64 caracteres), `SEED_DEV_PASSWORD` (vazia, precisa ser preenchida), e os dois limites. Os valores que já existiam não mudaram. Cópia anterior em `.env.bak`. Sem RF/UC: configuração de ambiente (RNF23).

**Decisões e ADRs** — as variáveis `E2E_*` e `CI` ficam fora do `.env`: são definidas pelo runner do E2E e pelo `docker/compose.e2e.yml`. Sem ADR.

**Arquivos principais** — `.env.example`, `.env` (local, não versionado), `markdown/history.md`.

**Pendente** — preencher `SEED_DEV_PASSWORD` no `.env` antes de rodar `make seed-dev`.

---

## 2026-12-09 — Seeds de desenvolvimento: dados realistas e contas de teste

**O que foi feito** — o seed de desenvolvimento passa a usar nomes de pessoas brasileiros, recursos com nome e descrição do dia a dia (Mesa do Salão Principal, capacidade 12, "Espaço de trabalho compartilhado") e veículos populares (Fiat Argo, Chevrolet Onix, Toyota Corolla) com placas simuladas. Há um gerente e um colaborador de teste fixos. O comando `make get-account TESTING=<admin|manager|collaborator>` mostra login e senha de uma conta de teste já cadastrada; não cria nem altera nada e recusa rodar em produção. O admin de teste é o único admin do seed principal (RF07).

**Decisões e ADRs** — sem ADR. As senhas de teste vêm das variáveis `SEED_DEV_PASSWORD` e `SEED_ADMIN_PASSWORD`, porque o banco guarda só o hash. A senha do admin é provisória: depois da troca obrigatória, o comando avisa que a senha exibida pode não valer mais.

**Arquivos principais** — `api/prisma/seed-dev.ts`, `api/prisma/test-accounts.ts`, `api/prisma/get-account.ts`, `api/package.json`, `Makefile`.

**Pendente** — o `.env` precisa de `JWT_SECRET` com pelo menos 32 caracteres e de `SEED_DEV_PASSWORD`; sem isso a API não sobe e o `make seed-dev` não roda. Depois, `make up`, `make seed-dev` e conferir `make get-account TESTING=admin|manager|collaborator`.

---

## 2026-12-09 — Correções da revisão do #17 e regra sobre segredos em registro

**O que foi feito** (UC14, UC15, UC17, UC19, UC22, UC24, UC33, RF40, RF80, RF81, RF85, RNF02, RNF07, RNF08, RNF26, RNF31) — corrigidos os 18 achados da revisão feita por subagente. Os principais: o token de redefinição de senha ia para o log e a auditoria; a tela da reserva duplicava o bloco de participantes; bloqueado ou anonimizado entrava como participante; a agenda mantinha a equipe antiga nas reservas confirmadas; "Reservar" falhava em HTTP fora de `localhost`; a anonimização deixava o nome nos avisos; participantes sem controle de versão.

**Decisões e ADRs** — definido pela pessoa responsável: reserva por dia começa a partir de amanhã (RF85) e participante bloqueado é recusado com `PARTICIPANT_UNAVAILABLE`. Novas regras: nenhum segredo em log ou auditoria (RNF31) e nada além do que os requisitos pedem. Pedido de aprovação não é aceito a menos de 1 hora do início. Sem ADR nova.

**Arquivos principais** — `e2e/tests/collaborator.spec.ts` (espera a saída terminar antes de pedir o link), `docker/compose.e2e.yml`, `api/src/common/privacy/`, `web/nginx.conf`, `api/src/modules/reservations/`, `web/src/features/reservations/`, `CLAUDE.md`, `docs/`.

**Pendente** — revisão e merge do #17. Avisos gravados antes desta correção não têm a marca que permite apagar o nome na anonimização (só em bancos locais).

## 2026-12-09 — Painel de PRs: #17 aberto

**O que foi feito** — commit, push e abertura do PR do painel do colaborador para `develop`.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — revisão e merge do #17 pela pessoa responsável.

## 2026-12-09 — Documentação e board alinhados ao estado do projeto

**O que foi feito** — o `README.md` deixa de dizer que o projeto está na fase 1. Arquitetura, modelagem e glossário passam a descrever as rotas e telas de reserva e o popup só de quem mudou de equipe (RF13). No board, cards já mergeados e completos viram `feito`; os que têm pendência voltam para `em andamento`, com o que falta; os desta entrega ficam `em revisão`, e as notas antigas foram reescritas.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `README.md`, `docs/arquitetura.md`, `docs/modelagem.md`, `docs/glossario.md`, `tasks/`.

**Pendente** — commit e PR da `feat/colaborador`.

## 2026-12-09 — Painel do colaborador: telas, API e reservas

**O que foi feito** (UC09, UC13 a UC22, UC24, UC33, RF13, RF22 a RF44, RF48, RF49, RF66, RF73 a RF76, RNF06 a RNF08, RNF14) — todos passam a consultar recursos e agenda num calendário próprio (dia, semana e mês; lista no celular), reservar, alterar, cancelar, escolher participantes, sair de reunião, ver "minhas reservas", usar o sininho, a linha do tempo e o popup de mudança de equipe, editar o próprio perfil e recuperar a senha. Gerente e administrador também reservam em nome de outro e veem as reservas da equipe. A API ganhou o núcleo e os comandos de reserva, consultas, notificações, perfil, redefinição de senha e o cancelamento automático.

- Correção (RF13): gerentes e colegas avisados de uma mudança de equipe recebiam o popup de confirmação, que é só de quem mudou.
- Correção (arquitetura 6.1): o login passa a contar também por IP e por e-mail (BE-30).

**Decisões e ADRs** — sem ADR nova; `@nestjs/schedule` entrou para o job. A página inicial lista as próximas reservas. O ambiente descartável do E2E afrouxa os limites de requisições, porque a suíte sai de um IP e entra várias vezes com o único administrador.

**Arquivos principais** — `api/src/modules/reservations/`, `notifications/`, `profile/`, `jobs/`, `auth/`, `web/src/features/reservations/`, `notifications/`, `profile/`, `web/src/components/shared/agenda/`, `e2e/tests/collaborator.spec.ts`, `docker/compose.e2e.yml`.

**Pendente** — commit e PR para `develop`; incluir `THROTTLE_LOGIN_IP_LIMIT` e `THROTTLE_LOGIN_EMAIL_LIMIT` no `.env.example` (a API usa 100 e 20 por padrão); revisão visual das telas; E2E de UC04, UC06 e UC31.

## 2026-12-08 — Arquivos irrelevantes fora do contexto do Claude Code

**O que foi feito** — `permissions.deny` do `.claude/settings.json` passa a recusar a leitura de dependências, builds, cobertura, relatórios do Playwright, `package-lock.json`, `*.tsbuildinfo` e `routeTree.gen.ts`.

**Decisões e ADRs** — sem ADR nova. Não foi criado `.claudeignore`: a documentação do Claude Code diz que o arquivo não tem efeito e manda usar regras `Read` em `deny`. Quem precisar ler algo dentro de `node_modules` (tipos de uma biblioteca, por exemplo) retira a regra temporariamente.

**Arquivos principais** — `.claude/settings.json`, `markdown/pull-requests.md` (#16 aberto; #15 em `develop`).

**Pendente** — discutir as outras medidas de economia de tokens, a começar pelo tamanho do `markdown/history.md`.

## 2026-12-08 — Correções da revisão do painel do gerente (#15)

**O que foi feito** (UC02, UC16, UC26, UC28, UC31, RF11, RF52, RF56, RF58, RF64, RF67, RNF14) — adicionar membro passa a exigir o botão "Adicionar"; reenviar convite mantém quem convidou; trocar os gerentes pelo administrador cancela só os pedidos de integração, não os de passagem; aprovar reserva e renomear equipe passam pela trava de equipes; "Integrar" não oferece quem já gerencia; Pendências ignora equipe da URL que não é mais sua; botões ficam desabilitados durante o envio, erros antigos somem e o gerente sem equipe vê uma explicação. O E2E ganhou a passagem de equipe.

**Decisões e ADRs** — sem ADR nova. O #14 foi mergeado antes do #15: o painel do gerente ainda não está na `main`.

**Arquivos principais** — `api/src/modules/teams/`, `invitations/`, `reservations/`, `web/src/features/teams/`, `pending/`, `users/`, `e2e/tests/manager.spec.ts`, `docs/arquitetura.md`, `markdown/pull-requests.md`.

**Pendente** — revisão e merge do #15 pela pessoa responsável.

## 2026-12-08 — Painel de PRs: #15 aberto e #14 registrado

**O que foi feito** — incluídos o PR #15 (painel do gerente) e o #14 (promoção de `develop` para `main`, ainda aberto).

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — o #14 acompanha a `develop`: se o #15 entrar antes, o painel do gerente vai junto para a `main`.

## 2026-12-08 — Painel do gerente

**O que foi feito** (UC02, UC07, UC08, UC25, UC26, UC27, UC28, UC29, UC31, UC32, RF04, RF11, RF51 a RF58, RF64, RF67, RNF02) — o gerente passa a ter Usuários, Equipes e Pendências: consulta os membros e quem está sem equipe, convida colaboradores, cria e renomeia equipes, adiciona quem está sem equipe, pede e cancela transferências, passa ou integra gerente e decide as pendências das próprias equipes. O escopo é conferido na API (`common/access`), dentro da transação nas escritas. O e-mail de outras pessoas chega mascarado (RF82).

**Decisões e ADRs** — definido pela pessoa responsável: na transferência, o gerente vê colaboradores de outras equipes só com nome e equipe atual (RF11). Escolhas desta entrega: o gerente vê o nome de todas as equipes e dos outros gerentes, para indicar o destino; pedir transferência de quem está sem equipe é recusado; não há cancelamento de passagem ou integração (sem requisito); aceitar uma passagem cancela os pedidos pendentes de quem saiu; criar e reenviar convite voltam a pegar a trava de equipes e reconferir quem pede. Sem ADR nova.

**Arquivos principais** — `api/src/common/access/`, `api/src/modules/teams/`, `pending/`, `invitations/`, `users/`, `web/src/routes/_app/_staff/`, `web/src/features/teams/`, `e2e/tests/manager.spec.ts`.

**Pendente** — reservas da equipe e reserva em nome de outro (dependem do núcleo de reservas, BE-18 a BE-23); E2E de UC04, UC06, UC16 e UC31; sininho e popup (FE-13).

## 2026-12-08 — Seeds com um único administrador e E2E em ambiente próprio

**O que foi feito** (RF07) — o seed do E2E não cria mais administradores: reaproveita o do seed principal e recusa rodar fora do `make test-e2e`. O `make test-e2e` passa a subir um ambiente próprio (`falqon-e2e`), apagado ao final. Os seeds principal e de desenvolvimento já criavam no máximo um.

**Decisões e ADRs** — ADR 0014 (proposta), que complementa a 0009.

**Arquivos principais** — `api/prisma/seed-e2e.ts`, `Makefile`, `docker/compose.e2e.yml`, `e2e/tests/`.

**Pendente** — o banco local ainda guarda os administradores criados por execuções antigas do E2E.

## 2026-12-08 — Painel de PRs: o #13 passa a incluir o administrador único

**O que foi feito** — atualizada a linha do PR #13 com a definição do administrador único (3.15).

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — revisão do PR #13 pela pessoa responsável.

## 2026-12-08 — Definição: um único administrador, que não pode ser bloqueado

**O que foi feito** (RF07, UC04, UC05, UC34) — a pessoa responsável definiu que há um só administrador e que ele não pode ser bloqueado. A API não promove mais ninguém a administrador e recusa rebaixar, bloquear ou anonimizar a conta (`ADMIN_PROTECTED`); a tela não oferece essas ações.

**Decisões e ADRs** — rebaixar e anonimizar entram na proteção porque deixariam o sistema sem administrador. Removida a trava de convite da entrada anterior: sem anonimizar o admin, a corrida não acontece; volta com o convite pelo gerente (BE-11). A pergunta 3.15 fica respondida.

**Arquivos principais** — `users.service.ts`, `users.dto.ts`, `UsersPage.tsx`, `docs/requisitos.md`.

**Pendente** — a unicidade é garantida pela aplicação, não pelo banco: o seed do E2E cria contas extras de administrador para os testes.

## 2026-12-08 — Painel de PRs: revisão do #13 publicada

**O que foi feito** — link da revisão no painel e a pergunta do admin bloqueado no roadmap (3.15).

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — revisão do #13 pela pessoa responsável.

## 2026-12-08 — Revisão do PR #13: corrida entre convidar e anonimizar

**O que foi feito** — revisão do #13 e do ajuste das configurações, feita na própria sessão (o subagente foi interrompido).

- UC34, RF81: um convite pedido enquanto quem convida era anonimizado ficava aberto. Criar e reenviar passam pela `lockMembership` e conferem de novo quem pede.
- RF32: a mensagem de `CAPACITY_EXCEEDED` passa a contar o dono.
- Tooltip conferido no navegador com toque e teclado: sem defeito.

**Decisões e ADRs** — nenhuma; `docs/arquitetura.md` e `docs/codigos-de-erro.md` atualizados.

**Arquivos principais** — `api/src/modules/invitations/invitations.service.ts`.

**Pendente** — a definir: um admin bloqueado pode convidar? Hoje pode convidar gerente e colaborador, embora não possa mudar papel nem bloquear.

## 2026-12-08 — Painel de PRs: #12 em develop e #13 aberto

**O que foi feito** — o #12 foi mergeado em `develop`; aberto o #13 com as duas regras.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — revisão do #13 pela pessoa responsável.

## 2026-12-08 — Capacidade da sala conta o dono; anonimizar cancela convites

**O que foi feito** — duas regras que estavam em aberto desde a revisão do #12, definidas a partir da sugestão feita à pessoa responsável. O #12 foi mergeado antes do registro das pendências, que segue neste PR.

- RF32, RF69: a edição de sala conta o dono mais os participantes.
- UC34, RF81: anonimizar cancela os convites pendentes que a pessoa enviou, com auditoria; a confirmação na tela avisa.

**Decisões e ADRs** — as duas regras acima, em `docs/casos-de-uso.md` e `docs/requisitos.md`. Sem ADR.

**Arquivos principais** — `api/src/modules/resources/invalidated.ts`, `api/src/modules/users/users.service.ts`, `UsersPage.tsx`.

**Pendente** — a recusa por capacidade na criação da reserva vem com a 5.3.

## 2026-12-08 — Três pendências do painel registradas no roadmap e nos cards

**O que foi feito** — para voltar depois, a pedido da pessoa responsável: convites de admin anonimizado (3.14, BE-11), dono da reserva na capacidade da sala (5.17, BE-18) e ação da auditoria em português (7.5, FE-15).

**Decisões e ADRs** — nenhuma; as duas regras continuam em aberto.

**Arquivos principais** — `markdown/roadmap.md`, `tasks/`.

**Pendente** — os três itens acima.

## 2026-12-08 — Configurações: títulos claros e ajuda nos limites de reserva

**O que foi feito** (UC12, RF20, RF71) — "Antecedência e limites" virou "Regras de reserva por tipo de recurso", com os campos agrupados por categoria, rótulos mais claros e um botão "?" que explica cada um (mouse, teclado e toque, RNF14).

**Decisões e ADRs** — nenhuma dependência nova: o tooltip usa o `radix-ui` que o projeto já tem.

**Arquivos principais** — `web/src/components/shared/InfoTip.tsx`, `Field.tsx`, `web/src/features/settings/components/CategoryRulesForm.tsx` e o teste.

**Pendente** — revisão do PR #12 pela pessoa responsável.

## 2026-12-08 — Painel de PRs: revisão do #12 publicada e #11 mergeado

**O que foi feito** — link da revisão do #12 no painel; o #11 (`develop` → `main`) consta como mergeado no GitHub.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — revisão do #12 pela pessoa responsável; passar a `em main` os PRs que o #11 levou.

## 2026-12-08 — Painel administrativo: correções da revisão do PR #12

**O que foi feito** — cada correção com um teste que falhava antes.

- RNF04: o token do convite era gravado no log da API, na auditoria e no log do Nginx; agora sai como `:token`.
- RF55, RF79, UC04: pedidos simultâneos podiam passar um gerente de 3 equipes, deixar o sistema sem administrador ou dar deadlock. Os comandos de pessoas e equipes passam por uma trava única.
- RF79: o último gerente não sai nem de equipe vazia, como já valia na lista de gerentes ("equipe sempre com gerente").
- RF69: a reserva em andamento passa a ocupar unidades na redução de equipamento.
- RF13: quem sai da equipe por mudança de nível é avisado. Pedidos pendentes só são cancelados quando perdem a validade, com aviso e auditoria.
- Telas: equipes não envia duas mudanças ao mesmo tempo; a confirmação de recurso fecha se o formulário muda; configurações parte do que está salvo; o convite não é consultado de novo ao voltar à aba.
- Testes: `workday()` podia dar a mesma data para dias diferentes perto do fim de semana; E2E de UC05, UC30 e UC34, que estavam `feito` sem ele.
- `make check` e `make test-e2e` passaram.

**Decisões e ADRs** — `docs/arquitetura.md` registra a trava `lockMembership`, que não muda a ordem da ADR 0003 para reservas.

**Arquivos principais** — `api/src/modules/{users,teams,pending,resources}`, `api/src/common/privacy/redact-path.ts`, `web/nginx.conf`.

**Pendente** — duas regras a definir pela pessoa responsável: o dono da reserva ocupa um lugar na capacidade da sala? Convites enviados por um admin que foi anonimizado devem ser cancelados?

## 2026-12-08 — Painel de PRs: #12 aberto

**O que foi feito** — aberto o PR #12 (painel administrativo) para `develop`.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — revisão por subagente, a pedido da pessoa responsável, e depois a revisão dela.

## 2026-12-08 — Painel administrativo: ponta a ponta, cards e roadmap

**O que foi feito**

- E2E do painel (UC02, UC03, UC10, UC11, UC12, UC23, UC25), no desktop e no celular; o seed do E2E passou a criar também um admin.
- Correção achada pelo E2E: as listas que mudam por ação de outras pessoas são buscadas de novo ao entrar na tela.
- `make check` e `make test-e2e` passaram. Cards, quadro e roadmap atualizados; cards dos PRs #7 e #8 passaram a `feito`; o #10 passou a `em develop` no painel de PRs.

**Decisões e ADRs** — `docs/arquitetura.md` 4.2 registra o grupo `invitation-links`.

**Arquivos principais** — `e2e/tests/admin.spec.ts`, `tasks/`, `markdown/`.

**Pendente**

- Telas e ações do gerente, perfil (UC33), "esqueci minha senha" (UC24), notificações (UC22) e as reservas.
- Limite de login por IP (BE-30).
- Auditoria mostra o código da ação em inglês (`resource_deactivated`); falta um texto em português.

## 2026-12-08 — Telas do painel administrativo

**O que foi feito** — telas do admin: usuários e convites (UC02, UC04, UC05, UC27, UC31, UC34), equipes (UC06, UC25, UC28), recursos (UC10, UC11, UC30), pendências (UC08, UC16, UC26, UC29), configurações (UC12) e auditoria (UC23); criação de conta pelo link do convite (UC03); menu por perfil e um componente único de confirmação com a lista afetada (RNF28).

**Decisões e ADRs** — listas suspensas nativas do navegador, sem dependência nova no front. Filtros ficam na URL; valor inválido é ignorado.

**Arquivos principais** — `web/src/features/`, `web/src/components/shared/`, `web/src/routes/_app/_admin/`.

**Pendente** — testes de ponta a ponta, cards e PR.

## 2026-12-08 — API do painel administrativo

**O que foi feito** — a pessoa responsável pediu todas as telas do painel administrativo na v1. Primeira parte, a API, só para o perfil admin:

- convites (UC02, UC03, UC31) com envio por SMTP, usuários (UC04, UC05, UC27, UC34), equipes (UC06, UC25, UC28), recursos (UC10, UC11, UC30), configurações (UC12), pendências (UC08, UC16, UC26, UC29) e consulta da auditoria (UC23);
- `reservation-impact` com prévia e execução reconferida na transação (RNF28), travas na ordem fixa e `common/time`.

**Decisões e ADRs**

- A ordem de fases do roadmap foi adiantada a pedido da pessoa responsável.
- O `test:cov` da API passa a rodar unitários **e** integração, como a ADR 0009 já define; por isso precisa do Postgres.
- Escolhas não escritas nos documentos, a confirmar na revisão: na redução de unidades de um equipamento, fica quem reservou primeiro; a capacidade da sala conta os registros de participantes; gerente e admin deixam de ser membros de equipe ao mudar de nível; o convite pede o nome na hora do aceite.
- Código novo no catálogo: `MANAGER_REQUEST_NOT_FOUND`. Dependência nova: `nodemailer`.

**Arquivos principais** — `api/src/modules/`, `api/test/integration/admin-*.spec.ts`.

**Pendente** — telas do painel. Reservas (criar, alterar, agenda) ficam fora: as ações de impacto e a aprovação são testadas com reservas gravadas direto no banco.

## 2026-12-08 — Painel de PRs: #10 em develop e promoção #11 aberta

**O que foi feito** — registrado o merge do PR #10 em `develop` e a abertura do PR #11 (`develop` → `main`), a pedido da pessoa responsável.

**Decisões e ADRs** — por autorização da pessoa responsável, esta atualização do painel foi um commit direto em `develop`, sem PR separado. É uma exceção, não regra nova.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — merge do #11.

## 2026-12-08 — Painel de PRs: #8 em develop e #9 fechado

**O que foi feito** — registrado o merge do PR #8 em `develop`. O PR #9, que só atualizava o painel, foi fechado a pedido da pessoa responsável, e o conteúdo veio para o #10.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — revisão e merge do #10.

## 2026-12-08 — Limite do `/me` sem sessão mantido em 30 por minuto

**O que foi feito** — a pessoa responsável decidiu manter o limite da arquitetura 6.1 (30 por minuto por IP) para o `/auth/me` sem sessão válida. Sem mudança de código. Com o limite excedido, a tela de login continua disponível, com a mensagem de `RATE_LIMITED`.

**Decisões e ADRs** — limite mantido; a proposta de 120 por minuto foi descartada.

**Arquivos principais** — `markdown/`.

**Pendente** — revisão e merge do PR #10; limite de login por IP (BE-30).

## 2026-12-08 — Login: três problemas da segunda revisão do PR #8 corrigidos

**O que foi feito**

- Senha com surrogate isolado devolvia 500 e gravava erro na auditoria. Validador próprio com `Buffer.byteLength(value) <= 72` no login e na troca de senha (UC01, RF78). O e-mail do login falhava do mesmo jeito (o `IsEmail` também usa `encodeURI`) e agora é recusado com `VALIDATION_ERROR`.
- A recusa de origem fica só no log técnico, com e-mail mascarado; a resposta continua 403 `FORBIDDEN_ROLE` (RNF30).
- 429 em `/auth/me` não esconde mais a tela de login, que mostra a mensagem de `RATE_LIMITED`; quem já está com a sessão aberta continua nela (arquitetura 6.1).
- ADR 0006 aponta que o trecho sobre o conteúdo do token foi substituído pela ADR 0013.

**Decisões e ADRs**

- `docs/arquitetura.md` 5.6: a recusa de origem entra na tabela como "só no log técnico". O RF77 fala em recusa por regra ou falta de permissão, e nenhum documento cita a de origem; a leitura aqui é que ela é proteção contra CSRF. A confirmar na revisão.
- O limite do `/me` anônimo **não mudou** (30 por minuto por IP, arquitetura 6.1): é mudança de regra e depende de aprovação.

**Arquivos principais** — `api/src/modules/auth/dto/`, `api/src/common/errors/`, `web/src/features/auth/`, `web/src/routes/`. Entregue no [PR #10](https://github.com/MaiconBruno/my-turn/pull/10), registrado em `markdown/pull-requests.md`.

**Pendente**

- Decidir o limite do `/me` anônimo. Proposta: limite próprio de 120 por minuto por IP, igual ao das rotas com login.
- Limite de login por IP (BE-30).
- Resíduo da máscara de e-mail: endereços com `/` ou `=` ainda expõem quase tudo.

## 2026-12-08 — Painel de PRs: PR #7 em develop

**O que foi feito** — o PR #7 (fase 2) foi mergeado em `develop` pela pessoa responsável. Em `markdown/pull-requests.md`, passou para `em develop`.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — ajustes do PR #8. A promoção de `develop` para `main` depende de validação.

## 2026-12-08 — Nova revisão do PR #8: em ajuste

**O que foi feito** — o PR #8 foi revisado de novo no commit `6f1f697` e a revisão foi postada como [comentário no PR](https://github.com/MaiconBruno/my-turn/pull/8#issuecomment-7531457303). Em `markdown/pull-requests.md`, o status passou de `aberto` para `em ajuste`.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — senha com surrogate isolado devolve 500; recusa de origem grava na auditoria sem limite; 429 em `/auth/me` esconde a tela de login; ADR 0006 sem apontar para a 0013; limite de login por IP (BE-30).

## 2026-12-08 — ADR 0013 aceita

**O que foi feito** — a ADR 0013 passou de `proposta` para `aceita`: o token leva a `session_version` e `/auth/me` fica liberado com troca de senha pendente (RF47). Sem mudança de código.

**Decisões e ADRs** — ADR 0013 aceita pela pessoa responsável; complementa a 0006.

**Arquivos principais** — `docs/adr/`, `markdown/`.

**Pendente** — BE-30; nova revisão e merge do #7 e depois do #8.

## 2026-12-08 — Revisão do PR #8: pontos corrigidos

**O que foi feito**

- Máscara de e-mail com acento e símbolos antes do `@` (RNF30).
- 401 com sessão aberta limpa a sessão e leva ao login, em `lib/http.ts` (ADR 0006).
- O guard de sessão só identifica; as recusas saíram para o `AccessGuard`, depois do limite de requisições (arquitetura 6.1).
- Escrita vinda de outra origem é recusada, inclusive login e logout (`OriginGuard`).
- Senha limitada a 72 bytes na API e no front (RF78).
- A API não sobe em produção com o `JWT_SECRET` de exemplo (RNF23).
- A auditoria de recusa e erro grava a área da rota (RF45).
- Troca de senha concorrente respondia 500 (confirmado em teste); agora `SESSION_REVOKED` (RF47).
- O login do front aceita os mesmos e-mails que a API, como `admin@localhost` (UC01).
- `seed-e2e` recusa `NODE_ENV=production`, como o `seed-dev`. No compose local o `.env` define `development`.
- Testes sem origem passaram a citá-la; o do pipe de validação agora exercita o pipe.
- Conferido: `make check` com Postgres temporário e os 10 testes E2E num compose separado.

**Decisões e ADRs**

- ADR 0013, **proposta**: `sv` no token e `/me` liberado com troca pendente.
- O limite por IP antes da sessão não foi criado como limite à parte: rota logada segue por usuário (arquitetura 6.1), e só pedido sem sessão válida conta por IP.
- Limite de login por IP não foi feito: segue a decisão de corrigir o limite de login depois (BE-30).

**Arquivos principais** — `api/src/common/`, `api/src/modules/auth/`, `web/src/lib/http.ts`, `web/src/router.tsx`, `docs/arquitetura.md`.

**Pendente**

- BE-30; aceitar ou não a ADR 0013; nova revisão e merge do #7 e depois do #8.
- Agora `/auth/me` sem sessão conta nos 30 por minuto por IP. Num escritório com um IP só, vale rever o valor antes de publicar.

## 2026-12-08 — Correções da revisão do PR #7 trazidas para a fase 3

**O que foi feito** — `feat/fase-2-banco` mesclada em `feat/fase-3-login`. No `.env.example`, `SEED_DEV_PASSWORD` fica vazia e o `JWT_SECRET` é mantido.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `.env.example`, `markdown/`, `tasks/`.

**Pendente** — pontos da revisão do #8; merge do #7 e depois do #8.

## 2026-12-08 — Revisão do PR #7: pontos corrigidos

**O que foi feito**

- O horário padrão só é semeado na primeira inicialização, na mesma transação do admin: fechar todos os dias continua valendo depois de reiniciar (RF20, RF46).
- Conexões do Prisma em UTC: com o servidor em `America/Sao_Paulo`, o instante era gravado com 3 h de erro, reproduzido em teste (RNF19).
- `seed-dev` recusa `NODE_ENV=production`; o `.env.example` não traz mais senha pronta.
- Nova migração com `CHECK`s de período, `occupies_slot` e `weekday` (RNF06, RF29, RF20).
- A senha dos seeds é gravada como informada, sem `trim()`.
- `make check` passa a rodar os testes de integração (`make test-integration`).
- Cards BE-03 a BE-06 apontam para o PR #7.

**Decisões e ADRs** — nenhuma ADR. O `make check` passa a precisar de um Postgres no ar.

**Arquivos principais** — `api/prisma/`, `api/src/common/prisma/prisma.service.ts`, `api/test/integration/`, `Makefile`, `docs/modelagem.md`.

**Pendente** — nova revisão e merge do #7; levar as correções para `feat/fase-3-login`.

## 2026-12-08 — Revisão do PR #8: em ajuste

**O que foi feito** — o PR #8 foi revisado e a revisão foi postada como [comentário no PR](https://github.com/MaiconBruno/my-turn/pull/8#issuecomment-7530758254). Em `markdown/pull-requests.md`, o status passou de `aberto` para `em ajuste` (o do #7 também).

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — tratar os pontos importantes e menores listados no comentário.

## 2026-12-08 — Revisão do PR #7: em ajuste

**O que foi feito** — o PR #7 foi revisado e a revisão foi postada como [comentário no PR](https://github.com/MaiconBruno/my-turn/pull/7#issuecomment-7530757680). Em `markdown/pull-requests.md`, o status passou de `aberto` para `em ajuste`.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — tratar os pontos importantes e menores listados no comentário.

## 2026-12-08 — Correção do limite de login pendente e cards atualizados

**O que foi feito**

- Registrada como pendente a correção do limite de login (roadmap 3.13, card BE-30): a chave "IP + e-mail" não barra tentativas de IPs diferentes na mesma conta.
- Cards atualizados com a situação real: PR #7 (BE-03 a BE-06), PR #8 (BE-07 a BE-10, FE-02, FE-03, INF-05) e o que falta em cada um. INF-07: instruções do agente marcadas como no repositório.

**Decisões e ADRs** — por pedido da pessoa responsável, o limite de login fica para corrigir depois; o PR #8 segue como está.

**Arquivos principais** — `tasks/`, `markdown/roadmap.md`.

**Pendente** — BE-30; merge do #7 e do #8; decidir se o próximo passo completa a fase 3 ou vai direto até a primeira reserva.

## 2026-12-08 — Painel de PRs: PR #8 do login aberto

**O que foi feito** — aberto o PR #8 (`feat/fase-3-login` → `develop`) e registrado no painel.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — merge do #7 e depois do #8.

## 2026-12-08 — Login e troca obrigatória de senha (UC01, RF47)

**O que foi feito** (tarefas 2.9, 3.1, 3.3, 3.4, 3.7, 3.11 e partes da 3.6 e 3.12)

- API: catálogo de erros e filtro global, máscara de e-mail, gravação da auditoria, sessão em cookie, guard de nível, limite de requisições e rotas `login`, `logout`, `me` e `change-required-password`.
- Front: telas de login e de troca obrigatória, área logada com guarda de sessão e página inicial provisória.
- E2E do UC01 com usuários próprios (`api/prisma/seed-e2e.ts`).

**Decisões e ADRs** — sem ADR nova.

- O recorte do piloto pulou a 3.2 e a 3.5, que o login não usa. Fase 3 começou antes do merge da fase 2, por pedido da pessoa responsável.
- O JWT leva o id e o `session_version`: sem a versão não há como a troca de senha encerrar as outras sessões (ADR 0006).
- Variável nova `JWT_SECRET`, no `.env.example` e no `.env` local.
- Os componentes Shadcn atuais trazem os pacotes `cn`, `radix-ui` e `class-variance-authority`.

**Arquivos principais** — `api/src/common/`, `api/src/modules/{auth,audit}/`, `web/src/features/auth/`, `web/src/routes/`, `e2e/tests/`.

**Pendente**

- 3.2, 3.5, 3.8, 3.9, 3.10; limites das rotas que ainda não existem (3.6); telas restantes da 3.12.
- Tratamento global de 401 em `lib/http.ts` (hoje a guarda de rota resolve ao navegar).
- A arquitetura 6.1 diz que o e-mail na chave do login impede trocar de IP, mas a chave "IP + e-mail" da tabela não impede. Seguida a tabela; decidir.
- Leitura de `CF-Connecting-IP` fica para a publicação (8.6).

## 2026-12-08 — Painel de PRs: PR #7 da fase 2 aberto

**O que foi feito** — aberto o PR #7 (`feat/fase-2-banco` → `develop`) e registrado no painel.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — revisão e merge do #7.

## 2026-12-08 — Fase 2 conferida e trazida para cima da develop

**O que foi feito**

- `develop` mesclada em `feat/fase-2-banco`. Conferido: `make check` (cobertura de 100%), 17 testes de integração em Postgres 16, as três migrações e o seed no banco local, e os 8 testes E2E de infraestrutura.
- Recuperadas as entradas da fase 1 deste histórico, apagadas da `develop` no merge `ea02cb6`.
- Tarefa 2.9 (seed do E2E) voltou para `a fazer`: estava marcada como feita sem código.
- Cards da fase 1 passaram para `feito`; PRs #5 e #6 para `em develop`.

**Decisões e ADRs** — nenhuma ADR. A 2.9 sai junto com o primeiro E2E de login, na fase 3.

**Arquivos principais** — `markdown/`, `tasks/`.

**Pendente** — revisão e merge do PR da fase 2; tarefa 2.9; validar o horário de funcionamento padrão.

## 2026-12-08 — Painel de PRs: PR #6 aberto

**O que foi feito** — aberto o PR #6 (`docs/fase-0-board-de-tarefas` → `develop`) e registrado em `markdown/pull-requests.md`. O #4, já mergeado em `develop`, passou de `aberto` para `em develop`.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — revisão e merge do #6.

## 2026-12-08 — Prompts do projeto registrados

**O que foi feito** — criado `docs/prompt-inicial.md` com o prompt inicial e os pedidos das fases 1 e 2, copiados do histórico local do Claude Code (entregável do teste prático, card INF-07).

**Decisões e ADRs** — o texto fica como foi enviado, com a nota de que foi recuperado depois do início da implementação.

**Arquivos principais** — `docs/prompt-inicial.md`, `tasks/infraestrutura/INF-07-entregaveis-teste-pratico.md`.

**Pendente** — o prompt do levantamento não está no histórico local.

## 2026-12-09 — PR #23 aberto para a regra de registro e o board por feature

**O que foi feito** — aberto o PR #23 (`docs/tasks-por-feature`) para `develop`. O painel de PRs passa a apontar para o número. Sem mudança de código.

**Decisões e ADRs** — sem ADR; o PR é só documentação.

**Arquivos principais** — `markdown/pull-requests.md`, `markdown/history.md`.

**Pendente** — revisão e merge do #23.

---

## 2026-12-09 — Regra de registro e board de tarefas por feature (`tasks/<feature>/<CARD>/`)

**O que foi feito** — regra nova no `CLAUDE.md`: toda mudança no projeto é registrada no histórico, no mesmo commit, e mudança de tarefa atualiza o `roadmap.md` da própria tarefa. O board em `tasks/` deixou de ser um arquivo por card dentro de uma pasta de área e passou a ser uma pasta por feature, com uma subpasta por tarefa (`tasks/<feature>/<CARD>-<nome>/`) contendo dois arquivos: `card.md` (o quê e por quê: origem, dependências, critério de pronto) e `roadmap.md` (status e entregas). Os 54 cards foram migrados sem perda de conteúdo; os links entre cards e para a raiz do repositório foram reescritos e checados (zero quebrados). O índice `tasks/README.md` passou a listar as tarefas por feature. Isso separa o contexto: quem trabalha numa tarefa lê só a pasta dela, e não o board inteiro.

**Decisões e ADRs** — as features das pastas usam os escopos de commit do `CLAUDE.md` (`infra`, `reservas`, `recursos`, `equipes`, `usuarios`, `acesso`, `notificacoes`, `auditoria`, `configuracoes`) e `ui` para o front de design. Pendências ficou em `reservas` (aprovação de reserva), e os cards de convite e perfil ficaram em `acesso` e `usuarios`. Sem ADR: é organização de documentação, não decisão de arquitetura.

**Arquivos principais** — `CLAUDE.md`, `tasks/` (54 pastas de tarefa e `tasks/README.md`), `README.md`, `docs/arquitetura.md`, `.claude/skills/fechar-tarefa/SKILL.md`, `markdown/pull-requests.md`.

**Pendente** — a tarefa de redesenho visual (ADR 0015, itens R.1 a R.7) ainda não tem pasta em `tasks/ui/`, porque o roadmap dela está nos PRs #21 e #22; criar a pasta quando esses PRs forem mergeados em `develop`.

---

## 2026-12-08 — Board de tarefas em `tasks/`

**O que foi feito** — criada a pasta `tasks/` com um card por tarefa, separados em front-end, back-end e infraestrutura, e o índice em `tasks/README.md`. Os cards cobrem as fases 1 a 8 do roadmap e os entregáveis do teste prático.

**Decisões e ADRs** — sem ADR nova. O `roadmap.md` continua sendo a fonte da ordem e do status; o card é atualizado junto. Status `em revisão` marca o que está feito em branch e ainda fora de `develop` (fases 1 e 2).

**Arquivos principais** — `tasks/`, `CLAUDE.md`.

**Pendente** — o prompt inicial pedido no teste prático não foi encontrado nesta cópia do repositório (card INF-07).

## 2026-12-08 — Lint do front num clone novo

**O que foi feito** — o script `lint` do `web/` passa a rodar `tsr generate` antes do ESLint. Sem o
`routeTree.gen.ts` (não versionado), o `make check` falhava em `router.tsx` num clone novo.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `web/package.json`.

**Pendente** — nada desta correção.

## 2026-12-08 — Fase 2: banco de dados

**O que foi feito** (tarefas 2.1 a 2.8)

- `schema.prisma` completo, com enums do Postgres e índices de leitura (RNF12).
- Três migrações: esquema inicial (com `citext`), restrição de exclusão com `btree_gist` (RNF06) e índices únicos parciais (RF64, RF68).
- `seed.ts` (primeiro admin, funcionamento e regras por categoria; RF46, RF20) e `seed-dev.ts`.
- `common/prisma`: `PrismaService` e helper `transaction`.
- Testes de integração em Postgres 16 real, um banco descartável por suíte.
- A imagem da API roda `migrate deploy` e o seed antes de subir (arquitetura 1.2 e modelagem 6), o que
  resolve o ponto deixado em aberto na tarefa 1.3.

**Decisões e ADRs** — sem ADR nova.

- Prisma 7.10 com o gerador `prisma-client-js`: o cliente fica em `node_modules`, sem código gerado dentro de `src/` e sem nova exclusão de cobertura (ADR 0009).
- `prisma` e `tsx` são dependências de produção, por causa da migração e do seed na subida.
- Horário de funcionamento padrão: segunda a sexta, 08:00–18:00. **A validar.**
- Fase 2 feita em paralelo com a fase 1, por pedido da pessoa responsável, na branch `feat/fase-2-banco`.

**Arquivos principais** — `api/prisma/`, `api/prisma.config.ts`, `api/src/common/prisma/`, `api/test/`, `api/Dockerfile`, `docs/modelagem.md` (v1.1).

**Pendente**

- `SEED_DEV_PASSWORD` precisa existir no `.env` para o `make seed-dev`.
- `make check` não roda `test:integration`: precisa de um Postgres no ar.
- O seed não aplica a regra de força na senha provisória; quem aplica é a troca obrigatória (fase 3).
- Abrir o PR depois do da fase 1.

## 2026-12-08 — Revisão do PR #5: itens menores

**O que foi feito** — imagens fixadas na versão completa (`postgres:16.16-alpine3.25`, `node:24.23.0-alpine3.25`, `nginx:1.30.8-alpine3.24`, `axllent/mailpit:v1.34.1`); comentário no `.env.example` explicando que a porta SMTP não é publicada na máquina; texto da tarefa 1.11 ajustado, já que o seed próprio é a 2.9; painel de PRs com o #5 de volta a `aberto`.

**Decisões e ADRs** — SMTP continua sem porta publicada, como na arquitetura 1.1. Atualizar versão de imagem passa a ser uma alteração explícita.

**Arquivos principais** — `api/Dockerfile`, `web/Dockerfile`, `docker-compose.yml`, `.env.example`, `markdown/roadmap.md`, `markdown/pull-requests.md`.

**Pendente** — nova revisão e merge do #5.

## 2026-12-08 — Revisão do PR #5: portas do .env chegam ao Playwright

**O que foi feito** — o `Makefile` exporta `WEB_PORT` e `MAILPIT_WEB_PORT`. Antes, quem mudava a porta no `.env` subia o ambiente na porta nova, mas o `make test-e2e` testava a 47080.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `Makefile`.

**Pendente** — itens menores da revisão.

## 2026-12-08 — Revisão do PR #5: make check em clone limpo

**O que foi feito** — o `lint` do `web/` passou a rodar `tsr generate` antes do ESLint. O `routeTree.gen.ts` não é versionado, e em um clone limpo o `make check` falhava no lint (`router.tsx`, `no-unsafe-assignment`). Item bloqueante da revisão.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `web/package.json`.

**Pendente** — demais itens da revisão.

## 2026-12-08 — Revisão do PR #5: em ajuste

**O que foi feito** — o PR #5 foi revisado no commit `e07845b` e a revisão foi postada como comentário no PR. Em `markdown/pull-requests.md`, o status passou de `aberto` para `em ajuste`.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — bloqueante: o `lint` do `web/` precisa rodar `tsr generate` antes do ESLint. Importante: exportar `WEB_PORT` e `MAILPIT_WEB_PORT` no `Makefile` para o Playwright. Três pontos menores estão no comentário do PR.

## 2026-12-08 — Painel de PRs: PR #5 da fase 1 aberto

**O que foi feito** — aberto o PR #5 (`feat/fase-1-infraestrutura` → `develop`), com as tarefas da fase 1, e registrado em `markdown/pull-requests.md`. No mesmo painel, o PR #4 passou de `aberto` para `em develop`, porque já estava mergeado.

**Decisões e ADRs** — o PR #5 foi aberto pela sessão da fase 1, a pedido da pessoa responsável, e não pela sessão de controle de PRs.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — revisão e merge do #5.

## 2026-12-08 — Portas do ambiente local restritas a 127.0.0.1

**O que foi feito** — no `docker-compose.yml`, as portas publicadas de `web` (47080), `db` (47432) e Mailpit (47025) passaram a escutar só em `127.0.0.1`. Antes ficavam abertas para a rede local, com o banco usando a senha de exemplo. Conferido com `make up`, `make test-e2e` (8 de 8) e `make check`.

**Decisões e ADRs** — decisão da pessoa responsável, em conversa. Consequência: outro aparelho (por exemplo um celular) não acessa o ambiente local; o teste de tela de celular segue pelo projeto `celular` do Playwright (RNF14). Sem ADR: os números das portas não mudam (ADR 0008).

**Arquivos principais** — `docker-compose.yml`, `README.md`.

**Pendente** — nada.

## 2026-12-08 — Fase 1 validada com Docker de verdade

**O que foi feito** — com o Docker 29 e o Compose instalados na máquina: `make up` subiu `web`, `api`, `db` e `mailpit` saudáveis; `btree_gist` criada; `make migrate`, `seed` e `seed-dev` rodaram dentro do container; recriar só a API manteve o `/api` respondendo pelo Nginx; `make test-e2e` passou os 8 testes (desktop e celular); `make check` passou com 100% de cobertura. Isso encerra as pendências de execução registradas nas entradas das tarefas 1.1, 1.3, 1.11 e 1.12.

**Decisões e ADRs** — `E2E_BROWSER_CHANNEL` (opcional) faz o Playwright usar um navegador já instalado, por exemplo `chrome`, em vez de baixar o Chromium. Sem ADR.

**Arquivos principais** — `e2e/playwright.config.ts`, `README.md`.

**Pendente** — Scalar em `/api/docs` (ADR 0012), com a primeira rota documentada; decidir se migrações e seed rodam na subida da API (arquitetura 1.2).

## 2026-12-08 — make check com cobertura, test-cov e test-e2e (tarefa 1.12) e fase 1 fechada

**O que foi feito** — `Makefile`: `test-cov` (cobertura em `api/` e `web/`, falha abaixo de 95% em qualquer uma) e `test-e2e` (Playwright contra o `make up`); `make check` passou a ser lint + tipos + `test-cov`; lint e tipos agora cobrem também `e2e/`. Conferido: `make check` passa no projeto e sai com erro quando uma função sem teste derruba a cobertura do `web/` para menos de 95%. `README.md` e `CLAUDE.md` da raiz atualizados com os comandos e o jeito de subir. Roadmap: nova tarefa 2.9 para o seed próprio do E2E.

**Decisões e ADRs** — o `make check` não depende do Docker nem do E2E: roda no host, e o E2E é um passo à parte (`make test-e2e`), como diz a ADR 0009. Sem ADR nova.

**Arquivos principais** — `Makefile`, `README.md`, `CLAUDE.md`, `markdown/roadmap.md`.

**Pendente**

- `make up` não rodou nesta máquina: não há Docker nem provedor de compose (há só Podman, sem `podman-compose`). Os serviços foram provados um a um pelo Podman, com as mesmas imagens e variáveis.
- Os testes E2E de página precisam do Chromium do Playwright (`npm --prefix e2e run browsers`); os de API e Mailpit passaram.
- Scalar em `/api/docs` (ADR 0012) ainda não foi ligado: entra com a primeira rota documentada.
- Decidir se migrações e seed rodam na subida da API (proposta da arquitetura 1.2).

## 2026-12-08 — E2E com Playwright contra o ambiente do make up (tarefa 1.11)

**O que foi feito** — pasta `e2e/` com Playwright 1.65, TypeScript estrito, ESLint e Prettier. `playwright.config.ts` aponta para `http://localhost:${WEB_PORT}` (47080) e para o Mailpit em `${MAILPIT_WEB_PORT}` (47025), com `locale` pt-BR e fuso `America/Sao_Paulo`, em dois projetos: `desktop` e `celular` (RNF14). Testes de fumaça em `tests/infra.spec.ts`: página inicial pelo Nginx, rota da SPA aberta direto, `/api/health` pelo Nginx com `X-Request-Id` (RNF29) e Mailpit no ar (RNF25). Os dois testes sem navegador (API e Mailpit) passaram contra a pilha montada pelo Podman, nos dois projetos.

**Decisões e ADRs** — o E2E chega à API pelo Nginx, porque a API não tem porta na máquina (arquitetura 1.1). `forbidOnly` ligado. Sem ADR nova: segue a ADR 0009.

**Arquivos principais** — `e2e/package.json`, `e2e/playwright.config.ts`, `e2e/tests/infra.spec.ts`, `.gitignore`.

**Pendente** — os dois testes de página precisam do Chromium do Playwright (`npm --prefix e2e run browsers`), que não está instalado nesta máquina: ainda não rodaram. O seed próprio do E2E (ADR 0009) depende das tabelas e entra na fase 2.

## 2026-12-08 — Correções achadas ao subir a pilha de verdade

**O que foi feito** — a pilha (db, mailpit, api, web) foi montada à mão pelo Podman, com as imagens dos Dockerfiles e as mesmas variáveis do compose, e revelou três defeitos, corrigidos aqui:

- `MAIL_FROM` entre aspas no `.env.example`: o `include` do make e o `--env-file` do Podman mantêm as aspas, e a API se recusava a subir. Agora sem aspas, que todos leem igual.
- O erro de subida (variável de ambiente inválida) saía no formato padrão do Nest, não em JSON: a API agora é criada já com o `JsonLogger` e passa ao `LOG_LEVEL` configurado depois de validar o ambiente (RNF29).
- O Nginx guarda o IP da API ao subir; se só a API fosse recriada, o `/api` respondia 502. O `web` agora tem `restart: true` na dependência da API.

Conferido depois das correções: healthcheck da API, `db:migrate` dentro do container, `/api/health` pelo Nginx com o mesmo `X-Request-Id` no log da API, rota da SPA aberta direto devolvendo o `index.html`, e o Mailpit no ar.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `.env.example`, `api/src/main.ts`, `docker-compose.yml`.

**Pendente** — o `docker compose` em si continua sem execução nesta máquina (sem Docker); o que foi provado é o conteúdo de cada serviço.

## 2026-12-08 — Makefile com os comandos únicos (tarefa 1.3)

**O que foi feito** — `Makefile` na raiz com `help` (padrão), `install`, `env`, `up`, `down`, `logs`, `migrate`, `seed`, `seed-dev`, `lint`, `typecheck`, `test` e `check` (lint + tipos + testes de `api/` e `web/`). `up` cria o `.env` a partir do `.env.example` se faltar e espera os quatro serviços ficarem prontos (`--wait`). `migrate`, `seed` e `seed-dev` rodam dentro do container da API. CLI do Prisma 7.10 na API, com `prisma.config.ts` e um `schema.prisma` só com a conexão (sem nenhum model), e os scripts `db:migrate`, `db:migrate:dev`, `db:seed` e `db:seed-dev`. Conferido num Postgres 16 real (via Podman): `db:migrate` responde "No pending migrations" e o `btree_gist` é criado pelo script de inicialização.

**Decisões e ADRs** — lint, tipos e testes rodam no host (Node 24), não no container: mais rápidos e sem depender do Docker. O motor do compose é configurável (`make up COMPOSE="podman compose"`). Prisma fixado em 7.10.1, a última estável (o `latest` do npm aponta para um RC da 8). As migrações não rodam sozinhas na subida da API: a arquitetura 1.2 deixa isso como proposta, então por ora é `make migrate`. `db:seed` e `db:seed-dev` só avisam que chegam nas tarefas 2.6 e 2.7. Sem ADR.

**Arquivos principais** — `Makefile`, `api/prisma/schema.prisma`, `api/prisma.config.ts`, `api/package.json`, `api/Dockerfile`.

**Pendente** — `make up`, `migrate` e `seed` dentro do Docker não foram executados nesta máquina (sem Docker). Decidir se as migrações e o seed rodam na subida da API (proposta da arquitetura 1.2).

## 2026-12-08 — docker-compose.yml do ambiente local (tarefa 1.1)

**O que foi feito** — `docker-compose.yml` com os quatro serviços da arquitetura 1.1: `db` (PostgreSQL 16 alpine, porta 47432 na máquina, volume próprio e `btree_gist` criada na primeira subida por `docker/db/init/01-btree-gist.sql`), `mailpit` (v1.34, caixa de entrada em 47025 e SMTP em 47125 só dentro da rede; RNF25), `api` (build de `api/`, porta 47300 só dentro da rede) e `web` (build de `web/`, Nginx em 47080, repassa `/api`). Todos com healthcheck; a ordem de subida espera o banco e o Mailpit prontos antes da API, e a API pronta antes do web (RNF17, ADR 0008).

**Decisões e ADRs** — a API não é exposta na máquina, como na tabela da arquitetura 1.1: o navegador e o E2E chegam a ela pelo Nginx, em `http://localhost:47080/api`. Dentro do Docker, o compose sobrescreve `DATABASE_URL` e o SMTP para os serviços `db` e `mailpit`. Pasta nova `docker/` na raiz para os arquivos de apoio do compose, registrada no mapa de pastas do `CLAUDE.md`. Sem ADR.

**Arquivos principais** — `docker-compose.yml`, `docker/db/init/01-btree-gist.sql`, `CLAUDE.md`.

**Pendente** — subir de fato (`make up`) não foi possível nesta máquina: não há Docker nem provedor de compose instalado (só Podman sem `podman-compose`). Compose escrito e conferido como YAML, ainda não executado.

## 2026-12-08 — .env.example (tarefa 1.2)

**O que foi feito** — `.env.example` na raiz com as portas (47080, 47300, 47432, 47025, 47125), as credenciais do banco, a `DATABASE_URL` vista do host, `NODE_ENV`, `LOG_LEVEL`, `APP_URL`, SMTP do Mailpit, as credenciais do primeiro admin do seed (RF46, RF47) e os doze limites de requisições da arquitetura 6.1 (RNF23). A imagem do Nginx do front ficou fixada em `1.30-alpine` (versão estável atual).

**Decisões e ADRs** — os valores de banco e SMTP do `.env` valem para quem roda no host; dentro do Docker o `docker-compose.yml` sobrescreve a URL do banco e o SMTP para os serviços `db` e `mailpit`. Sem ADR.

**Arquivos principais** — `.env.example`, `web/Dockerfile`.

**Pendente** — o segredo da sessão (cookie) entra na fase 3, com a autenticação.

## 2026-12-08 — Front: Vitest, Testing Library e MSW com cobertura mínima de 95% (tarefa 1.10)

**O que foi feito** — Vitest 5 com `jsdom`, React Testing Library, `@testing-library/user-event`, `@testing-library/jest-dom` e MSW 3. `src/test/` com `setup.ts` (jest-dom, servidor do MSW, limpeza entre testes), `render.tsx` (`renderRoute`: aplicação inteira com QueryClient novo por teste, sem nova tentativa, e histórico em memória) e `msw/handlers.ts` + `msw/server.ts`. `test:cov` com `coverage.thresholds` em 95 nas quatro métricas, provider `v8`, e só as exclusões da ADR 0009. Testes mínimos: página inicial, página de não encontrado com clique de volta (user-event), `lib/http` com resposta e erro `{ code, message }` pelo MSW, `lib/query`, `cn` e a montagem do `main.tsx`. Conferido que uma função sem teste derruba o `test:cov` e que uma requisição sem handler derruba o teste.

**Decisões e ADRs** — requisição sem handler do MSW é erro (`onUnhandledFrame: 'error'`, nome da opção no MSW 3): nenhum teste fala com a rede real. `window.scrollTo` vira função vazia no setup, porque o jsdom não implementa rolagem. `main.tsx` é testado em vez de excluído da cobertura. Sem ADR nova: segue a ADR 0009.

**Arquivos principais** — `web/vitest.config.ts`, `web/src/test/`, `web/src/**/*.test.ts(x)`, `web/package.json`.

**Pendente** — nada desta tarefa.

## 2026-12-08 — Front: esqueleto Vite + React + Tailwind + Shadcn (tarefa 1.5)

**O que foi feito** — `web/` passou a ser uma SPA Vite 8 + React 19 com TypeScript estrito, Tailwind 4, Shadcn (`components.json` e tema `neutral` em `src/index.css`, `lib/utils.ts` com `cn`), TanStack Router por arquivos (`__root.tsx` com página de não encontrado e `index.tsx` provisório) e TanStack Query (`lib/query.ts`), `lib/http.ts` com Axios em `/api` e `withCredentials`. ESLint com `strictTypeChecked` e regras de hooks, Prettier. Dockerfile em dois estágios (build do Vite e Nginx) e `nginx.conf` como template: serve o build, devolve `index.html` nas rotas da SPA e repassa `/api/*` para a API com `X-Forwarded-For` e `X-Request-Id` (arquitetura 6.1, RNF29).

**Decisões e ADRs** — `routeTree.gen.ts` não é versionado: `typecheck`, `build` e os testes rodam `tsr generate` antes. Porta e endereço da API no Nginx vêm do ambiente (envsubst da imagem oficial), então mudar a porta no `.env` basta. Nenhum componente do Shadcn instalado ainda: entram pela CLI quando a primeira tela pedir. Sem ADR.

**Arquivos principais** — `web/package.json`, `web/vite.config.ts`, `web/tsconfig.json`, `web/components.json`, `web/src/index.css`, `web/src/main.tsx`, `web/src/app.tsx`, `web/src/router.tsx`, `web/src/routes/`, `web/src/lib/`, `web/Dockerfile`, `web/nginx.conf`.

**Pendente** — testes e cobertura do front (1.10). Tratamento de 401/403/409/422/429/500 em `lib/http.ts` fica para a fase 3, com a autenticação.

## 2026-12-08 — API: logger em JSON com request_id (tarefa 1.7)

**O que foi feito** — `api/src/common/logging/`: `JsonLogger` (implementa o `LoggerService` do Nest e escreve uma linha JSON por evento na saída padrão, com `timestamp`, `level`, `context`, `message` e `request_id`), `RequestIdMiddleware` (aceita o `X-Request-Id` que chega do Nginx se tiver formato seguro, senão gera um UUID; devolve o id no cabeçalho e registra cada requisição ao terminar, com método, caminho sem query string, status e duração) e o contexto da requisição em `AsyncLocalStorage`. `LOG_LEVEL` escolhe o nível. Testes citando o RNF29.

**Decisões e ADRs** — sem biblioteca de log (pino e afins): o próprio `LoggerService` do Nest atende à arquitetura 5.6 ("logger do Nest em JSON, sem ferramenta extra"). Caminho registrado sem query string, porque ela pode levar token. Jest dos testes compila o programa inteiro (sem `isolatedModules`) para não contar, na cobertura, o ramo que o TypeScript gera no metadado de injeção; a config foi para `api/jest.config.mjs`, com o motivo comentado. Regra `no-unsafe-class-instance-assignment` do typescript-eslint desligada: as opções do Nest são classes, mas recebem objeto literal. Sem ADR.

**Arquivos principais** — `api/src/common/logging/`, `api/src/main.ts`, `api/src/app.module.ts`, `api/jest.config.mjs`, `api/CLAUDE.md` (pasta `logging/` em `common/`).

**Pendente** — a máscara de e-mail no log técnico (RNF30) entra com `common/privacy`, quando houver e-mail para registrar.

## 2026-12-08 — API: validação das variáveis de ambiente (tarefa 1.6)

**O que foi feito** — `@nestjs/config` global com validação por class-validator em `api/src/config/`. Obrigatórias: `DATABASE_URL` (só `postgres`/`postgresql`), `APP_URL`, `SMTP_HOST`, `SMTP_PORT` e `MAIL_FROM`. Com padrão: `NODE_ENV`, `API_PORT` (47300), `LOG_LEVEL` e os doze limites de requisições da arquitetura 6.1 (`THROTTLE_*_LIMIT` e `THROTTLE_*_TTL_SECONDS`). Variável faltando ou inválida impede a subida e lista o que corrigir (RNF23). `AppConfigService` tipado para ler com `infer: true`. Testes unitários citando o RNF23.

**Decisões e ADRs** — class-validator também para o ambiente, como nos DTOs (arquitetura 2), em vez de acrescentar zod à API. No host, a API lê o `.env` da raiz; no Docker, as variáveis do `docker-compose.yml`. Sem ADR.

**Arquivos principais** — `api/src/config/env.validation.ts`, `api/src/config/config.module.ts`, `api/src/config/types.ts`, `api/src/main.ts`.

**Pendente** — as variáveis de sessão (segredo do cookie) e do seed entram nas fases 2 e 3, junto do código que as usa.

## 2026-12-08 — API: Jest com cobertura mínima de 95% (tarefa 1.9)

**O que foi feito** — Jest 30 + ts-jest na API, com `coverageThreshold.global` em 95 nas quatro métricas (linhas, ramos, funções e instruções). Scripts `test`, `test:cov` e `test:integration` (pasta `test/integration/`, banco real, a partir da fase 2). Exclusões de cobertura só as da ADR 0009: `main.ts`, `*.module.ts`, `*.dto.ts`, `types.ts` e `*.d.ts` (`prisma/` e `test/` ficam fora por não estarem em `src/`). Teste mínimo do `HealthController`. Conferido que uma função sem teste derruba o `test:cov` (saída 1).

**Decisões e ADRs** — o Nest 12 é distribuído só como ESM; o Jest roda com `node --experimental-vm-modules` e `isolatedModules`, como no template oficial do Nest 12. Sem ADR nova: segue a ADR 0009.

**Arquivos principais** — `api/package.json` (bloco `jest`), `api/test/jest-integration.json`, `api/tsconfig.json`, `api/src/health/health.controller.spec.ts`.

**Pendente** — nada desta tarefa.

## 2026-12-08 — API: esqueleto Nest.js (tarefa 1.4)

**O que foi feito** — `api/` passou a ser um projeto Nest.js 12 com TypeScript estrito (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`), ESLint com `strictTypeChecked`, Prettier e Dockerfile em dois estágios (build e execução só com dependências de produção, usuário `node`). Prefixo global `/api` e rota `GET /api/health`, usada pelo healthcheck do Docker e pelo E2E. `.editorconfig` na raiz (arquitetura 3.1).

**Decisões e ADRs** — TypeScript fixado em `~6.0`: o 7.0 já saiu, mas ts-jest, typescript-eslint e o CLI do Nest ainda não o aceitam. Node 24 nas imagens. Sem ADR: é versão de ferramenta, não muda a arquitetura.

**Arquivos principais** — `api/package.json`, `api/tsconfig.json`, `api/eslint.config.mjs`, `api/Dockerfile`, `api/src/main.ts`, `api/src/health/`, `.editorconfig`.

**Pendente** — testes e cobertura (1.9), variáveis de ambiente (1.6) e logger (1.7). `npm audit` aponta avisos em dependências de desenvolvimento, a revisar.

## 2026-12-08 — Painel de PRs: PR #4 aberto

**O que foi feito** — aberto o PR #4 (`docs/fase-0-pontos-de-validacao` → `develop`), da tarefa 0.12, e registrado em `markdown/pull-requests.md` com status `aberto`.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — revisão e merge do #4; depois, validar `develop` para promover a `main`.

## 2026-12-08 — Fase 0 fechada: pontos da seção 13 validados

**O que foi feito** (tarefa 0.12 do roadmap)

- Os 9 pontos da seção 13 da arquitetura foram validados com o time; a arquitetura passou para a v0.4.
- Agenda de reservas com **calendário próprio**, feito com componentes Shadcn: dia, semana, mês para veículo, lista no celular e unidades livres de equipamento (RF22, RF27, RNF14). Nova tarefa 5.15 no roadmap; as telas passam a ser a 5.16.
- Documentação da API com **Scalar** em `/api/docs`, no lugar do Swagger UI. O `@nestjs/swagger` continua só como gerador do OpenAPI.
- Validados sem mudança: sessão em cookie `httpOnly` de 8 horas; troca de senha encerra as outras sessões (`USERS.session_version`); rotina de cancelamento a cada minuto; sininho a cada 30 segundos; ajustes de modelagem; skills em `.claude/skills/`; itens de apoio à IA; idioma e commit.

**Decisões e ADRs**

- **ADR 0011** — calendário próprio com Shadcn (FullCalendar e react-big-calendar descartados).
- **ADR 0012** — Scalar para a documentação da API.

**Arquivos principais**

`docs/arquitetura.md` (v0.4, seções 2, 3.4.4, 8 e 13), `docs/adr/0011-*`, `docs/adr/0012-*`, `docs/modelagem.md`, `web/CLAUDE.md`, skill `novo-modulo-api`, `markdown/roadmap.md`, `markdown/pull-requests.md`.

**Pendente**

- Fase 0 completa. Falta a validação de `develop` para promover a `main`.
- Próximo passo combinado: regras de componentes Shadcn.
- Fase 1 liberada para começar.

## 2026-12-08 — Painel de PRs: fase 0 em develop

**O que foi feito** — `markdown/pull-requests.md` atualizado: PRs #1 e #2 da fase 0 passaram para `em develop` (os dois foram mergeados em `develop`; o #2 não foi fechado). Registrado o PR #3, desta atualização.

**Decisões e ADRs** — nenhuma.

**Arquivos principais** — `markdown/pull-requests.md`.

**Pendente** — validar `develop` antes de abrir o PR de `develop` para `main`.

## 2026-12-08 — Controle de pull requests

**O que foi feito** — criado `markdown/pull-requests.md`, com o fluxo de PR, os status possíveis, uma seção por fase e a tabela de promoções para `main`. Registrados os PRs #1 e #2 da fase 0.

**Decisões e ADRs** — toda execução de fase, ou de tarefa dentro dela, atualiza `markdown/pull-requests.md` no mesmo commit. Uma sessão dedicada controla e abre os PRs. Sem ADR: é processo.

**Arquivos principais** — `markdown/pull-requests.md`, `CLAUDE.md`, skill `fechar-tarefa`.

**Pendente** — decidir se o PR #2 é fechado, já que o #1 contém o mesmo commit.

## 2026-12-08 — Fluxo de branches e PRs

**O que foi feito** — definido o fluxo de entrega e criada a branch `docs/fase-0-contexto-e-documentacao`.

**Decisões e ADRs** — cada entrega vai por PR para `develop`; o PR de `develop` para `main` só depois da validação. Commits, histórico e PRs ficam numa sessão dedicada. Sem ADR: é processo, não arquitetura.

**Arquivos principais** — `CLAUDE.md` (Commits e branches).

**Pendente** — validar o PR da fase 0 antes de levar `develop` para `main`.

## 2026-12-08 — Commits validados, estratégia de testes e histórico obrigatório

**O que foi feito**

- Conventional Commits passaram a ser conferidos pela máquina: `package.json` na raiz só com ferramentas de repositório, `commitlint.config.mjs` (cabeçalho, corpo e rodapé com até 100 caracteres, escopo obrigatório da lista fechada) e hooks do husky (`commit-msg` e `pre-commit`). Tarefa 1.8 do roadmap, feita antes da fase 1 porque vale já para os commits de documentação.
- Regra nova: **toda feature nova nasce com teste**, na mesma tarefa, com a tabela do que cada tipo de entrega exige.
- Estratégia de testes redefinida: Jest na API, **Vitest + React Testing Library + MSW** no front, **Playwright** para ponta a ponta em `e2e/`, cobertura mínima de **95%** em linhas, ramos, funções e instruções, separada por pasta.
- Regra nova: **toda alteração ou definição gera entrada aqui**, não mais uma por sessão. O `pre-commit` recusa commit sem `markdown/history.md`.
- Escopos novos de commit: `testes` e `ui`. Tipos novos: `build`, `ci`, `perf`, `style`, `revert`.

**Decisões e ADRs**

- **ADR 0009** — estratégia de testes e cobertura de 95%. **Substitui** a linha "sem testes de ponta a ponta no front no MVP" da seção 11 da arquitetura. E2E é medido por caso de uso, não por linha.
- **ADR 0010** — Conventional Commits com commitlint e husky, e histórico obrigatório no commit.

**Arquivos principais**

`package.json`, `commitlint.config.mjs`, `.husky/`, `CLAUDE.md`, `web/CLAUDE.md`, `api/CLAUDE.md`, `docs/adr/0009-*`, `docs/adr/0010-*`, `docs/arquitetura.md` (seção 11), skills `fechar-tarefa`, `nova-tela-web` e `novo-modulo-api`, `.claude/settings.json`, `markdown/roadmap.md` (tarefas 1.8 a 1.12).

**Pendente**

- Instalar e configurar Vitest/RTL/MSW, Jest com cobertura e Playwright: dependem de `web/` e `api/` existirem (tarefas 1.9 a 1.12).
- Próximo passo combinado: regras de componentes com Shadcn.
- Continua pendente a tarefa 0.12 (9 pontos da seção 13 da arquitetura).

---

## 2026-12-08 — Estrutura inicial e contexto do projeto

**O que foi feito** (fase 0 do roadmap, tarefas 0.1 a 0.11)

- Repositório criado, com `main` e `develop`. `develop` é a branch de trabalho.
- Árvore de pastas da raiz, de `api/` e de `web/`, conforme a seção 3 da arquitetura. **Nenhum código ou tela**: só estrutura e documentação.
- `README.md`: proposta do sistema, stack, portas, estrutura e convenções.
- `CLAUDE.md` em três níveis (raiz, `api/`, `web/`), cada um com as regras daquele escopo e apontando para `docs/`.
- Os três documentos de levantamento entraram em `docs/`: `casos-de-uso.md` (v0.6), `requisitos.md` (v0.4) e `arquitetura.md` (v0.3). As referências internas a `claude/` foram trocadas por `docs/`.
- Documentos novos:
  - `docs/modelagem.md` — UML do banco, com os ajustes da seção 10 da arquitetura **já aplicados** (`is_exclusive`, restrição de exclusão, enums, índices únicos parciais);
  - `docs/fluxos.md` — diagrama de casos de uso por ator, máquina de estados da reserva e sequência dos fluxos principais;
  - `docs/matriz-permissoes.md` — quem pode o quê, por perfil e escopo de equipe (RNF02);
  - `docs/codigos-de-erro.md` — catálogo de `code`, HTTP e mensagem, com origem no requisito;
  - `docs/glossario.md` — português ↔ inglês, com lista de termos proibidos.
- `markdown/roadmap.md` — 9 fases, da infraestrutura ao fechamento, cada tarefa ligada a UC/RF.
- `.claude/settings.json` e as 6 skills do projeto em `.claude/skills/`.

**Decisões e ADRs**

Oito ADRs escritas, registrando o que já estava decidido nos documentos e o que foi fechado agora:

| ADR | Decisão |
|---|---|
| 0001 | SPA com React + Vite + TanStack, não Next.js |
| 0002 | Uma instância da API, sem Redis, fila ou WebSocket |
| 0003 | Concorrência com travas no Postgres + restrição de exclusão |
| 0004 | CQRS por pastas, no mesmo banco, sem `@nestjs/cqrs` |
| 0005 | Estados como enums do Postgres |
| 0006 | Sessão em cookie `httpOnly` com JWT, usuário relido a cada requisição |
| 0007 | Nada é apagado: inativação, bloqueio e anonimização |
| 0008 | Cloudflare Pages para o front publicado, Mailpit no local |

Duas decisões da seção 13 da arquitetura foram **assumidas** ao escrever a modelagem, e precisam de confirmação:

- **ponto 3** — trocar ou redefinir a senha encerra as outras sessões. Virou a coluna `USERS.session_version` (ADR 0006). Se for descartada, a coluna sai.
- **ponto 5** — os ajustes de modelagem da seção 10 estão aplicados em `docs/modelagem.md`.

**Pendente**

- Tarefa 0.12: fechar com o time os 9 pontos da seção 13 da arquitetura. O mais urgente é o **ponto 1**, calendário próprio com Shadcn ou biblioteca pronta, porque afeta a fase 5.
- Nada começa na fase 1 antes disso.
