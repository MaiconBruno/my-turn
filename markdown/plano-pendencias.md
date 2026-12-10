# Plano das pendências documentadas

> Plano de 2026-12-09, já executado salvo a INF-06 e a INF-07. O que está em aberto hoje fica em [pendencias.md](pendencias.md).

Criado em 2026-12-09. Cobre só o que já está escrito em `tasks/` e no roadmap; tarefas novas serão estruturadas em outra sessão. Um PR por tarefa, cada um saindo de `develop`.

## Ordem de execução

| # | Tarefa | Roadmap | Tamanho | Observação |
|---|---|---|---|---|
| 1 | Reconciliar o board (21 cards "em revisão" já estão em `develop`) e registrar este plano | — | P | só documentação |
| 2 | FE-15 · ação da auditoria em português | 7.5 | P | `web/src/features/audit` |
| 3 | E2E dos UC04, UC06 e UC31 (fecha BE-11, BE-13, BE-14, FE-04, FE-05, FE-06) | 3.9, 4.1, 4.2 | M | só `e2e/` |
| 4 | FE-02 · `components/shared/`: tabela, filtro, confirmação, aviso de bloqueio | — | M | conferir o que já existe antes |
| 5 | BE-28 · Scalar em `/api/docs`, só em desenvolvimento | 8.5 | P | ADR 0012 |
| 6 | BE-29 · revisão final da API: erros x catálogo, desempenho, máscara de e-mail | 8.2–8.4 | M | integração com Postgres |
| 7 | FE-16 · responsividade das telas em celular | 8.1 | G | depende do redesenho R.5/R.6 |
| 8 | FE-17 · mensagens e privacidade nas telas | 8.2, 8.4 | M | depois da FE-16 |
| 9 | INF-06 · publicação no Cloudflare Pages | 8.6 | M | depende de FE-17 e BE-29 |
| 10 | INF-07 · entregáveis do teste prático | — | manual | gravação de tela e link: só a pessoa responsável |

Redesenho R.5, R.6, R.7 e R.9 têm card em [`tasks/ui/`](../tasks/README.md) desde 2026-12-09; a ordem é R.5, R.9, R.7, R.6, R.10 (varredura dos componentes em todos os perfis), e só então FE-16 e FE-17. A fase 9 (mapas de reserva) vem depois, no [roadmap](roadmap.md).

## Regra de cada PR

`make check` verde, teste citando UC/RF/RNF, entrada no topo de `markdown/history.md`, roadmap da tarefa, `markdown/roadmap.md`, `tasks/README.md` e `markdown/pull-requests.md` atualizados.

## Definições da pessoa responsável (2026-12-09)

- **INF-06 e INF-07 são feitos por ela, à mão.** A IA não executa nem tenta executar: só os mantém sinalizados como pendência quando perguntarem o que falta (INF-06 precisa da conta e das credenciais do Cloudflare; INF-07 é a gravação de tela e o link do repositório).
- **BE-29 abre PR novo** só depois que os PRs já abertos (#30 a #33) forem mergeados em `develop`.
- **FE-02 vira PR à parte e é a próxima tarefa**, a começar depois da confirmação do merge dos PRs acima.
- Ordem de merge sugerida: #30, #31, #32, #33. Cada um edita o topo de `markdown/history.md` e o fim de `markdown/pull-requests.md`, então os seguintes pedem um rebase simples depois de cada merge.

## Situação em 2026-12-09

Executadas e em `develop`: itens 1 a 6 (#30 a #35), mais a regra de documentação (#36) e as correções do painel (#37, #38). Falta: FE-16 e FE-17 (dependem do redesenho R.5 e R.6, ainda sem card), INF-06 e INF-07 (da pessoa responsável) e a promoção de `develop` para `main`, quando ela validar.
