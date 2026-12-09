# 0009 — Estratégia de testes: unitário, integração e ponta a ponta, com cobertura mínima de 95%

- **Status:** aceita
- **Data:** 2026-12-08
- **Substitui:** a linha "Sem testes de ponta a ponta no front no MVP" da seção 11 de `docs/arquitetura.md`

## Contexto

A seção 11 da arquitetura previa testes pragmáticos: unitários nas regras puras, integração com banco real para concorrência e **nenhum teste de ponta a ponta**. O time decidiu subir a régua: toda feature nova nasce com teste, o front passa a ter teste de componente e os fluxos principais ganham teste de ponta a ponta, com um número mínimo de cobertura conferido pela máquina, e não por revisão.

## Decisão

Três camadas, cada uma com sua ferramenta:

| Camada | Onde | Ferramenta | O que prova |
|---|---|---|---|
| **Unitário** | `api/src/**/*.spec.ts` | Jest (padrão do Nest) | regra pura, escopo, service com Prisma substituído |
| **Unitário / componente** | `web/src/**/*.test.tsx` | Vitest + **React Testing Library** + `@testing-library/user-event` + `@testing-library/jest-dom`, API simulada com **MSW** | tela, formulário, estado de carregando/vazio/erro, invalidação do Query |
| **Integração** | `api/test/integration/` | Jest + Postgres real do Docker | travas, concorrência, idempotência, versão |
| **Ponta a ponta** | `e2e/` na raiz | **Playwright**, contra o ambiente do `make up` | o fluxo principal de cada UC, do clique ao banco |

**Cobertura mínima de 95%** em linhas, ramos (*branches*), funções e instruções, **separada por pasta** (`api/` e `web/`), medida sobre unitário + integração. Abaixo disso, o comando de teste **falha** — e `make check` falha junto.

- `api/`: `coverageThreshold.global` do Jest em 95 nas quatro métricas.
- `web/`: `coverage.thresholds` do Vitest (provider `v8`) em 95 nas quatro métricas.
- **Ponta a ponta não entra no número de linhas.** A cobertura do E2E é medida por caso de uso: todo UC do roadmap marcado como `feito` tem ao menos um teste em `e2e/` com o UC no nome. A lista de UC sem E2E é conferida no `fechar-tarefa`.

**Fora da conta de cobertura**, e só estes: `web/src/components/ui/` (gerado pelo Shadcn), `web/src/routeTree.gen.ts`, `api/prisma/`, `main.ts`, `*.module.ts`, `*.dto.ts`, arquivos de tipos (`types.ts`, `*.d.ts`) e as próprias pastas de teste. Acrescentar um item a esta lista exige nova ADR.

**Verificações transversais:** `api/src/common/errors/catalog.spec.ts` e `web/src/lib/errors.test.ts` comparam os catálogos com `docs/codigos-de-erro.md` (RNF16); `api/test/integration/performance.spec.ts` confere as consultas principais em até 1 s no volume de referência (RNF12, RNF13).

**Toda feature nova cria teste** na mesma tarefa: regra nova → unitário; comando de reserva ou trava → integração (skill `teste-de-concorrencia`); tela nova → teste de componente com RTL; UC completo → E2E.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **Manter sem E2E no front** (decisão anterior) | Os erros mais caros do Falqon atravessam a fronteira: invalidação de cache que esquece a agenda, guarda de rota com `must_change_password`, prévia de impacto que não bate com a execução. Só o E2E vê isso. |
| **Cypress** | Equivalente para o caso, mas o Playwright roda vários navegadores e abas no mesmo teste (útil para "dois usuários reservando ao mesmo tempo"), com paralelismo nativo e sem custo de painel. |
| **Enzyme / testar estado interno do componente** | Abandonado e acoplado à implementação. A RTL testa o que a pessoa vê e faz. |
| **Vitest também na API** | Possível, mas o Nest gera e documenta tudo para Jest; trocar não paga o atrito. |
| **Cobertura de 80%** (padrão comum) | O time escolheu 95% como régua. O custo é aceito: as exclusões acima evitam que a régua force teste de código gerado. |
| **Cobertura medida no total das duas pastas** | Um lado muito coberto esconderia o outro. |

## Consequências

- `make check` passa a rodar `test:cov` nas duas pastas; `make test-e2e` roda o Playwright (exige `make up`).
- Teste escrito só para subir número (sem asserção que importe) é recusado em revisão: cobertura é piso, não objetivo.
- MSW vira dependência do front: os *handlers* ficam em `web/src/test/msw/` e devolvem respostas no formato `{ code, message }` do catálogo.
- O E2E precisa de banco limpo e previsível: usa o `seed` e fábricas próprias, **nunca** os dados do `seed-dev`.
- **Revisita isso:** se o tempo do `make check` passar de 5 minutos, separar o E2E num passo de CI próprio.
