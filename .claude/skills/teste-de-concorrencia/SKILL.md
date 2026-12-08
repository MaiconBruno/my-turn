---
name: teste-de-concorrencia
description: Escrever um teste de integração do Falqon contra o Postgres real do Docker, disparando pedidos simultâneos para provar que travas, idempotência e controle de versão funcionam. Use ao criar ou alterar qualquer comando de reserva, ou ao tocar nas travas.
---

# Teste de concorrência

Regra de concorrência não se testa com mock: só banco real prova trava. Estes testes ficam em `api/test/integration/` e rodam contra o Postgres do Docker (`make up` antes).

## 1. Forma do teste

```
1. prepara o cenário com as fábricas de test/helpers
2. dispara N pedidos AO MESMO TEMPO  → Promise.allSettled, nunca em sequência
3. afirma sobre o RESULTADO AGREGADO → quantos passaram, quantos falharam e com que code
4. afirma sobre o BANCO              → quantas linhas ocupam o horário de fato
```

O passo 4 é o que importa: um teste que só olha a resposta HTTP não prova que o banco ficou íntegro.

`Promise.all` não serve: ele aborta no primeiro erro, e aqui o erro é o resultado esperado de um dos pedidos.

## 2. Os casos que precisam existir

| Caso | Esperado | Origem |
|---|---|---|
| Dois pedidos simultâneos, mesma sala, mesmo horário | 1 confirma, 1 recebe `SLOT_UNAVAILABLE`; 1 linha com `occupies_slot` | RNF06 |
| Dois pedidos simultâneos, mesma pessoa, recursos diferentes, mesmo horário | 1 confirma, 1 recebe `PERSON_CONFLICT` | RF26 |
| Pessoa como **participante** em um e dona em outro, simultâneos | 1 confirma, 1 recebe `PERSON_CONFLICT` | RF33 |
| Equipamento com 2 unidades, 3 pedidos simultâneos de 1 unidade | 2 confirmam, 1 recebe `NO_UNITS_AVAILABLE` | RF27 |
| Mesmo `command_id` enviado duas vezes, simultâneo | 1 reserva criada, as duas respostas iguais | RNF07 |
| Duas alterações simultâneas na mesma reserva | 1 passa, 1 recebe `VERSION_CONFLICT` | RNF08 |
| Dois pedidos simultâneos de transferência do mesmo colaborador | 1 passa, 1 recebe `TRANSFER_ALREADY_PENDING` | RF68 |
| Dois convites simultâneos para o mesmo e-mail | 1 passa, 1 recebe `INVITATION_ALREADY_ACTIVE` | arquitetura 5.3 |
| Aprovar duas vezes ao mesmo tempo | 1 aprova, 1 recebe 409 | arquitetura 5.3 |
| Carga cruzada: pedidos que travam recursos e pessoas em ordens opostas | nenhum deadlock | ADR 0003 |

## 3. Nome do teste

Cita a regra de origem, sempre:

```
RF27: três pedidos simultâneos de equipamento com duas unidades confirmam só dois
RNF07: command_id repetido simultaneamente cria uma reserva só
```

## 4. Isolamento

- Cada teste limpa o que criou, ou roda em banco próprio. Teste de concorrência que vaza estado gera falha intermitente, que é pior que teste faltando.
- **Nunca** use o banco de desenvolvimento com dados de `seed-dev`.
- Sem `sleep` para "dar tempo". Se o teste depende de espera, ele está errado: ou dispara de fato ao mesmo tempo, ou aguarda uma condição explícita.

## 5. Se o teste ficar instável

Instabilidade aqui quase nunca é "coisa de teste". Procure nesta ordem:

1. trava faltando no comando;
2. travas fora da ordem fixa (recursos por id → pessoas por id);
3. projeção ou notificação fora da transação;
4. teste que não limpa o estado.

## 6. Fechar

`make check` roda unitários e integração. Depois, a skill `fechar-tarefa`.
