---
name: comando-de-reserva
description: Criar ou alterar um comando de escrita de reserva no Falqon (criar, alterar, aprovar, recusar, cancelar, participantes, sair), garantindo transação, ordem das travas, projeção, notificação e auditoria. Use em qualquer mudança dentro de api/src/modules/reservations/commands.
---

# Comando de reserva

Esta é a parte do sistema onde um erro vira reserva duplicada. Siga a sequência inteira, sem atalho.

Leia antes: `docs/adr/0003-travas-no-postgres.md`, `docs/adr/0004-cqrs-sem-biblioteca.md` e o fluxo da seção 3 de `docs/fluxos.md`.

## 1. Antes da transação (barato primeiro)

1. **Idempotência.** Na criação, se o `command_id` já existe em `RESERVATION_STATUS_CONTROL`, devolva o resultado anterior. Não crie nada (RNF07).
2. **Perfil e bloqueio.** Usuário bloqueado é recusado em qualquer comando de reserva: `USER_BLOCKED` (RF80).
3. **Escopo.** Reservando em nome de outro? `canActOnUser`. Incluindo participante? `canAddParticipant` (RF59).
4. **Regras puras**, em `reservations/rules`, sem tocar no banco: funcionamento, antecedência, duração máxima, capacidade. Veículo **não** obedece ao horário de funcionamento, só aos dias de início e fim (RF72).
5. **Prazo**, quando se aplica: alterar e mexer em participantes só até 1 hora antes (RF35, RF74); sair só até 1 hora antes (RF34); aprovar só com mais de 1 hora (RF73).

## 2. Dentro da transação, nesta ordem

```
BEGIN
  1. trava os recursos        SELECT … FOR UPDATE, por id crescente
  2. trava as pessoas         advisory lock por user_id, por id crescente
  3. checa limite de reservas ativas da categoria (admin não tem limite)
  4. checa disponibilidade    individual: sobreposição | equipamento: soma de unidades
  5. checa conflito de pessoa dono + participantes, entre sala, estação e veículo
  6. grava                    RESERVATIONS, PARTICIPANTS, STATUS_CONTROL
  7. projeta                  projection/ atualiza RESERVATION_AGENDA_VIEW
  8. notifica                 uma linha por destinatário
  9. audita                   type 'action' (ou 'automatic' se foi o sistema)
COMMIT
```

**A ordem das travas é recursos antes de pessoas, sempre por id crescente.** Fora dela, dois comandos simultâneos travam um ao outro.

Regra violada em qualquer ponto: `ROLLBACK`, auditoria `type: 'refusal'` com o `code` (gravada **fora** da transação, pelo filtro global) e erro 409 ou 422.

## 3. Status inicial e transições

- Nasce `confirmed` se não exige aprovação, ou se quem pede é gerente ou admin (RF28, RF30).
- Nasce `pending` nos demais casos, e notifica os gerentes da equipe do dono — ou o admin, se não houver equipe (RF84).
- `occupies_slot` é `true` em `pending` e `confirmed`; `false` em `refused` e `canceled`.
- `is_exclusive` é `true` para sala, estação e veículo; `false` para equipamento e para mesa compartilhada (`shared_seats`, ADR 0016).
- Alteração usa `version`: se não bateu, `VERSION_CONFLICT` (RNF08).
- Transição condicionada ao status atual: se já foi decidida, 409 com o estado atual.

## 4. O que nunca pode faltar

| Esquecimento | Consequência |
|---|---|
| Projeção fora da transação | agenda mostra horário livre que não existe |
| Pessoas não travadas | conflito de pessoa passa com acessos simultâneos |
| Travas fora de ordem | deadlock sob carga |
| `is_exclusive` errado | restrição de exclusão não protege |
| Notificação em outra transação | aviso enviado sobre algo que deu rollback |
| `new Date()` na regra | prazo errado no fuso de Brasília — use `common/time` |

## 5. Teste obrigatório

Todo comando novo ganha um teste em `api/test/integration/`, com Postgres real, disparando **dois pedidos simultâneos** e afirmando que só um passou. Nome cita o requisito: `RNF06: dois pedidos simultâneos na mesma sala, só um confirma`.

## 6. Fechar

`make check`, depois a skill `fechar-tarefa`.
