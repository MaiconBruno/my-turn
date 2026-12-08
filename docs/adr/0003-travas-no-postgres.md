# 0003 — Concorrência resolvida com travas no Postgres

- **Status:** aceita
- **Data:** 2026-12-08

## Contexto

Duas regras não podem falhar nem com acessos simultâneos (RNF06):

1. duas pessoas não reservam o mesmo recurso individual no mesmo horário;
2. uma pessoa não tem duas reservas entre sala, estação e veículo no mesmo horário, como dona ou participante (RF26).

Há ainda o equipamento por quantidade: a soma das unidades reservadas no período precisa ser confiável (RF27).

## Decisão

Três camadas, todas **dentro da transação** do comando de reserva:

1. **Trava do recurso** — `SELECT … FOR UPDATE` na linha do recurso, antes de checar disponibilidade. Dois pedidos para o mesmo recurso ficam em fila, e o segundo enxerga a reserva do primeiro. Resolve também a soma de unidades do equipamento.
2. **Trava das pessoas** — advisory lock por transação, chaveado pelo `user_id` de cada envolvido (dono e participantes). Com as pessoas travadas, a checagem de conflito de pessoa é segura.
3. **Restrição de exclusão no banco** — `EXCLUDE USING gist` em `RESERVATION_STATUS_CONTROL`, ativa quando `occupies_slot AND is_exclusive`. Rede de segurança: se uma falha de código deixar passar, o banco recusa.

**Ordem fixa das travas, em qualquer comando: recursos (por id crescente) → pessoas (por id crescente).** Os comandos em massa seguem a mesma ordem. Fora dessa ordem, dois comandos simultâneos travam um ao outro.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **Trava na memória da API** (mutex, fila interna) | Garantiria a regra apenas dentro de um processo. Mesmo com uma instância, é frágil: qualquer script, migração ou segunda instância futura passa por fora. A regra precisa estar onde o dado está. |
| **Só a restrição de exclusão, sem travas** | A restrição cobre sobreposição de recurso individual, mas **não** o conflito de pessoa nem a soma de unidades do equipamento. E o erro chegaria como violação de constraint, sem a mensagem de negócio certa. |
| **Só travas, sem a restrição** | Funcionaria enquanto o código estivesse correto. A restrição custa um índice e protege contra o nosso próprio erro. |
| **Isolamento `SERIALIZABLE`** | Empurraria o problema para erros de serialização e nova tentativa em todos os comandos, com mais carga e mais código de retry, para resolver o que duas travas explícitas resolvem. |
| **Redis para locks distribuídos** | Não há instância distribuída (ADR 0002), e introduziria um ponto de falha fora do banco que guarda a verdade. |

## Consequências

- Precisamos da extensão `btree_gist` no PostgreSQL. Entra na primeira migração.
- `RESERVATION_STATUS_CONTROL` ganha a coluna `is_exclusive`, preenchida pelo comando (`true` para sala, estação e veículo).
- Quando a restrição dispara, a API traduz para `SLOT_UNAVAILABLE`: o usuário vê "este horário não está mais disponível", nunca um erro de banco.
- Os testes de concorrência precisam de **banco real** (Postgres do Docker), não de mock: ficam em `api/test/integration/`.
- **Revisita isso:** se surgir um recurso que seja individual **e** por quantidade ao mesmo tempo, a condição da restrição precisa ser repensada.
