# 0004 — CQRS por pastas, no mesmo banco, sem `@nestjs/cqrs`

- **Status:** aceita
- **Data:** 2026-12-08

## Contexto

As reservas têm escrita complexa (regras, travas, transação, notificação, auditoria) e leitura frequente e simples (agenda em calendário, "minhas reservas", reservas da equipe, com até 1 segundo de resposta pelo RNF12). São dois perfis de carga bem diferentes sobre os mesmos dados.

## Decisão

Separar **comando** (escrita) de **consulta** (leitura) **dentro da API e no mesmo banco**, por estrutura de pastas:

```
modules/reservations/
├── commands/     escrita: valida, trava, grava, projeta, notifica, audita
├── queries/      leitura: lê RESERVATION_AGENDA_VIEW
├── rules/        validações puras, sem banco
├── locking/      travas (ADR 0003)
├── projection/   atualiza a AGENDA_VIEW na mesma transação
└── visibility/   aplica "ocupado" ou nome, conforme o perfil
```

O lado de leitura é a tabela desnormalizada `RESERVATION_AGENDA_VIEW` (já traz nome do recurso, nome do dono e equipe), **atualizada na mesma transação do comando**.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **`@nestjs/cqrs`** | Acrescenta barramento de comandos, de consultas e de eventos. O MVP não usa nada disso: não há handler remoto, nem event sourcing, nem reprojeção assíncrona. Seria estrutura sem função, e mais indireção para a IA e para as pessoas seguirem. |
| **Banco separado para leitura** | Pediria replicação e tornaria a leitura eventualmente defasada, justamente numa agenda em que ver um horário livre que já não existe é o pior erro possível. |
| **Projeção assíncrona por evento ou fila** | Introduz defasagem e um serviço a mais (ADR 0002). Na mesma transação, a leitura nunca está errada. |
| **Nenhuma separação: consultar direto as tabelas normalizadas** | A agenda precisaria de três ou quatro junções em cada carregamento, e a regra de visibilidade ficaria espalhada pelas consultas. |
| **View materializada do Postgres** | O refresh é em bloco, não incremental por reserva: ou fica defasada, ou custa caro a cada escrita. |

## Consequências

- A escrita fica mais caro: cada comando atualiza também a projeção. Aceitável, porque a proporção de leitura é muito maior.
- A `AGENDA_VIEW` também precisa ser atualizada quando muda algo que ela **copia**: nome do recurso, nome do dono (inclusive na anonimização) e equipe do dono. Esquecer isso é a falha típica desse desenho — por isso `projection/` é o único lugar que escreve nela.
- A regra de visibilidade (colaborador vê só "ocupado") **não** fica na tabela: é aplicada na resposta da API, conforme o perfil de quem consulta (RNF03). Assim uma única linha da projeção serve aos três perfis.
- Nenhuma parte da aplicação escreve na `AGENDA_VIEW` fora de `projection/`.
- **Revisita isso:** se a escrita começar a estourar os 2 segundos do RNF12 por causa da projeção.
