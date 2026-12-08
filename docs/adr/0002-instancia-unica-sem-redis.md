# 0002 — Uma instância da API, sem Redis, fila ou WebSocket

- **Status:** aceita
- **Data:** 2026-12-08

## Contexto

Volume de referência do MVP (RNF13): até 500 usuários, 200 recursos e 1.000 reservas por dia. Tempo de resposta exigido (RNF12): 1 segundo nas consultas, 2 segundos nas escritas. Isso cabe com folga em uma instância.

## Decisão

**Uma única instância da API**, sem balanceador, sem Redis, sem fila de mensagens e sem WebSocket.

Em consequência:

| Necessidade | Onde fica |
|---|---|
| Travas de concorrência | no Postgres (ADR 0003) |
| Sessão | no cookie assinado, não no servidor (ADR 0006) |
| Leitura rápida da agenda | tabela `RESERVATION_AGENDA_VIEW`, no mesmo banco |
| Limite de requisições | contadores em memória, `@nestjs/throttler` |
| Atualização do sininho | polling de 30 segundos do TanStack Query |
| Notificação e auditoria | gravadas na mesma transação do comando |

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **Redis** | Só passaria a ser útil com várias instâncias, para compartilhar os contadores de limite. Travas, sessão e cache de leitura já estão resolvidos sem ele. Acrescentaria um serviço para operar e monitorar. |
| **Fila (RabbitMQ, BullMQ) para projeção e notificação** | A agenda e as notificações precisam estar corretas no instante do commit. Gravá-las na mesma transação é mais simples **e** mais correto: a leitura nunca fica defasada. |
| **WebSocket para o sininho** | Um contador atualizado a cada 30 segundos atende. WebSocket pediria estado de conexão por usuário, que é justamente o que impediria a instância única de ser simples. |
| **Várias instâncias desde já** | A API não guarda estado, então pode ser escalada depois sem mudar o código. Escalar agora seria pagar complexidade por um volume que não existe. |

## Consequências

- Os contadores do limite de requisições **zeram quando a API reinicia**. Aceitável no MVP.
- A rotina de cancelamento automático roda a cada minuto **sem trava contra execução dupla**, porque só existe uma instância. Se um dia houver duas, essa rotina é o primeiro ponto a corrigir.
- Reiniciar a API causa indisponibilidade curta. Aceitável para um sistema interno.
- **Revisita isso:** se o volume crescer muito acima do RNF13, ou se passar a existir mais de uma instância. Nesse dia, revisar: contadores de limite, rotina do agendador e, só então, Redis.
