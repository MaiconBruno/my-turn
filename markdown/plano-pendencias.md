# Plano das pendências documentadas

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

Redesenho R.5, R.6 e R.7 não têm card em `tasks/`; ficam para a sessão de estruturação.

## Regra de cada PR

`make check` verde, teste citando UC/RF/RNF, entrada no topo de `markdown/history.md`, roadmap da tarefa, `markdown/roadmap.md`, `tasks/README.md` e `markdown/pull-requests.md` atualizados.
