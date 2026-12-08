---
name: novo-modulo-api
description: Criar um módulo novo na API Nest.js do Falqon (controller, service, DTOs, escopo de equipe, erros do catálogo, auditoria e testes). Use ao começar qualquer área nova da API — usuários, equipes, recursos, configurações, notificações, auditoria.
---

# Novo módulo na API

Antes de escrever: leia o UC e os RF da área em `docs/casos-de-uso.md` e `docs/requisitos.md`, e confira em `docs/matriz-permissoes.md` quem pode cada ação.

## 1. Estrutura

```
api/src/modules/<nome>/
├── <nome>.module.ts
├── <nome>.controller.ts
├── <nome>.service.ts
├── dto/
│   ├── create-<x>.dto.ts
│   └── update-<x>.dto.ts
└── <nome>.service.spec.ts
```

Nome da pasta em inglês, do glossário (`docs/glossario.md`). Registre o módulo em `app.module.ts`.

## 2. Controller — só HTTP

- Prefixo `/api` já é global; a rota aqui é só o recurso (`@Controller('teams')`).
- Perfil exigido pelo guard de perfil; `@CurrentUser()` para pegar quem está agindo.
- DTO de entrada com class-validator. Nenhuma regra de negócio, nenhum Prisma.
- `@ApiTags` e `@ApiResponse` (do `@nestjs/swagger`, que só gera o OpenAPI): o contrato aparece no Scalar em `/api/docs` e é o que a IA lê para construir o front (ADR 0012).

## 3. Service — regra, escopo, transação

Nesta ordem:

1. **Existe?** Senão, `BusinessRuleError('<X>_NOT_FOUND')`.
2. **Escopo de equipe**, com `common/access` (`isManagerOf`, `canActOnUser`). O guard disse o nível; aqui se confere a equipe. Falha → `FORBIDDEN_SCOPE`.
3. **Regra de negócio.** Erro só com `code` que exista em `docs/codigos-de-erro.md`.
4. **Transação** se houver mais de uma escrita, ou escrita + notificação + auditoria.
5. **Auditoria** na mesma transação, com `type: 'action'`, a área certa, e `details` com valor anterior e novo — **e-mail mascarado** por `common/privacy`.
6. **Notificação** se o evento está na lista da seção 3.11 dos casos de uso.

## 4. Se a ação cancela reservas

Não implemente o cancelamento aqui. Use `modules/reservation-impact`, que já faz prévia + execução com reconferência (RNF28). Exponha **duas rotas**: uma de prévia e uma de execução.

## 5. Erro novo

Se precisar de um `code` que não existe:

1. acrescente em `docs/codigos-de-erro.md` (seção da área, com a origem RF/RNF);
2. acrescente no catálogo de `common/errors`;
3. espelhe em `web/src/lib/errors.ts`.

Nunca invente mensagem no service.

## 6. Testes

- `*.spec.ts` ao lado, cobrindo cada regra e cada recusa de escopo.
- Nome cita o requisito: `RF55: recusa vincular gerente que já tem 3 equipes`.
- Precisa de banco real (concorrência, trava, idempotência)? Vai para `api/test/integration/`.
- **Obrigatório na mesma tarefa**: módulo sem teste não está pronto. Cada `code` que o service lança tem um teste que o provoca.
- `npm run test:cov` em `api/` precisa ficar em 95% ou mais (ADR 0009).

## 7. Fechar

`make check` precisa passar. Depois, rode a skill `fechar-tarefa`.
