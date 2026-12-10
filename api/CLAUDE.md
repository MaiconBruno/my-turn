# CLAUDE.md — api/ (Nest.js)

API REST do Falqon My Turn. Monólito modular, **uma única instância**, Prisma direto nos services (sem camada de repositório). Leia primeiro o `CLAUDE.md` da raiz.

## Anatomia de um módulo

```
modules/<nome>/
├── <nome>.module.ts
├── <nome>.controller.ts      # só HTTP: rota, DTO, perfil exigido. Nenhuma regra.
├── <nome>.service.ts         # regra + escopo de equipe + transação
├── dto/                      # class-validator; um DTO por operação
└── <nome>.service.spec.ts    # unitário, ao lado do arquivo testado
```

O módulo de reservas é o único com separação explícita de comando e consulta:

```
modules/reservations/
├── commands/     criar, alterar, aprovar, recusar, cancelar, participantes, sair
├── queries/      agenda, minhas reservas, reservas da equipe (leem AGENDA_VIEW)
├── rules/        validações puras, sem banco: funcionamento, antecedência, duração, capacidade
├── locking/      travas de recurso (FOR UPDATE) e de pessoa (advisory lock)
├── projection/   atualiza RESERVATION_AGENDA_VIEW na mesma transação
└── visibility/   aplica "ocupado" ou nome, conforme o perfil de quem consulta (RNF03)
```

`reservation-impact/` concentra o "cancelar reservas afetadas e avisar" que serve a cinco situações: inativação de recurso, edição de recurso, mudança de funcionamento, bloqueio e anonimização (RF08, RF18, RF69, RF71, RF81). **Uma única implementação; não duplique.**

## O que fica em `common/`

| Pasta | Papel |
|---|---|
| `prisma/` | `PrismaService` e helper de transação |
| `auth/` | guard de sessão, guard de perfil, decorator `@CurrentUser` |
| `access/` | escopo de equipe: `isManagerOf`, `canActOnUser`… (RNF02) |
| `rate-limit/` | throttler, chave por IP/e-mail/usuário, leitura do IP real |
| `errors/` | `BusinessRuleError`, catálogo de códigos, filtro global |
| `time/` | conversão UTC ↔ `America/Sao_Paulo`, início e fim de dia |
| `pagination/` | parâmetro `page` e o formato `{ items, total, page, pageSize }`, com 10 por página (RNF35) |
| `privacy/` | máscara de e-mail, nome nos textos e URL sem token (RF82, RF81, RNF30, RNF31) |
| `logging/` | logger JSON na saída padrão e `request_id` por requisição (RNF29) |

## Regras não negociáveis

- **Toda escrita de reserva numa transação só:** travar recurso (`SELECT … FOR UPDATE`) e pessoas (advisory lock por `user_id`), **sempre em ordem crescente de id, recursos antes de pessoas**, para não haver deadlock. Na mesma transação: gravar, atualizar a projeção, criar as notificações e gravar a auditoria.
- **Erro só via `BusinessRuleError`** com `code` do catálogo (`docs/codigos-de-erro.md`). Nunca `throw new BadRequestException('texto')`.
- **Escopo sempre conferido no service** com `common/access`, além do guard de perfil. O guard diz o nível; o service diz se é a equipe dele.
- **Datas sempre por `common/time`.** Nunca `new Date()` numa regra de calendário.
- **E-mail mascarado** antes de gravar em `details` da auditoria ou no log técnico. O `JsonLogger` mascara de novo a linha final, mas isso é só rede de segurança.
- **URL com token passa por `redactPath`** antes de qualquer log ou auditoria (RNF31); nunca registre corpo, cookie ou cabeçalho de autorização.
- **Aviso que cita alguém pelo nome leva `named(pessoa)` no payload**, para a anonimização apagar o nome (RF81).
- **Ações com impacto têm duas rotas:** uma de prévia (só lista o que será afetado) e uma de execução, que **reconfere a lista dentro da transação** (RNF28).
- **Nada é apagado.** `is_active = false`, `is_blocked`, `anonymized_at`.

## Proibições

- Sem `@nestjs/cqrs`: comando e consulta são separados por pastas e services.
- Sem camada de repositório: service usa Prisma direto.
- Sem Redis, sem fila, sem WebSocket (ADR 0002).
- Sem `DELETE` em registro de domínio.
- Sem mudança de banco fora de migração Prisma — e toda migração atualiza `docs/modelagem.md`.

## Erros e HTTP

Formato único: `{ code, message, details? }`.

| Situação | HTTP |
|---|---|
| Não autenticado | 401 |
| Sem permissão ou fora do escopo | 403 |
| Não encontrado | 404 |
| Conflito de horário, pessoa ou versão | 409 |
| Regra de negócio violada | 422 |
| Limite de requisições | 429 (com `Retry-After`) |
| Erro técnico | 500 (mensagem genérica; detalhe só no log) |

## Testes

- **Unitários** (`*.spec.ts`, ao lado do arquivo): regras puras de `reservations/rules` e helpers de `common/access`.
- **Integração** (`test/integration/`), com Postgres real do Docker: concorrência no mesmo recurso, conflito de pessoa, unidades de equipamento, `command_id` repetido e alteração simultânea.
- Nome do teste cita o requisito: `RF27: recusa equipamento sem unidade disponível no período`.
- **Toda feature nova nasce com teste**, na mesma tarefa: cada regra, cada recusa de escopo e cada `code` de erro que o service pode lançar.
- **Cobertura mínima de 95%** em linhas, ramos, funções e instruções (`coverageThreshold.global` do Jest), somando unitário e integração (ADR 0009). Fora da conta só: `main.ts`, `*.module.ts`, `*.dto.ts`, `prisma/` e `test/`.
- O fluxo HTTP completo de cada UC é provado em `e2e/` (Playwright, na raiz), não aqui.

## Scripts

`dev`, `build`, `lint`, `typecheck`, `test`, `test:integration`, `test:cov` (falha abaixo de 95%). Na raiz, `make check` roda todos.
