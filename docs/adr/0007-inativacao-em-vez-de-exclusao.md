# 0007 — Nada é apagado: inativação, bloqueio e anonimização

- **Status:** aceita
- **Data:** 2026-12-08

## Contexto

O sistema precisa de histórico íntegro de reservas e de auditoria (RNF11, RNF18), e ao mesmo tempo atender à LGPD para quem sai da empresa (RF81, seção 3.13 dos casos de uso). As duas coisas puxam em direções opostas: guardar tudo e não guardar dado pessoal de quem saiu.

## Decisão

**Nenhum registro de domínio é apagado fisicamente.**

| Entidade | Como "sai" | Coluna |
|---|---|---|
| Recurso | inativado, preservado no banco, indisponível para reserva e para visualização | `is_active = false` |
| Usuário que não deve mais reservar | bloqueado, mantendo a consulta | `is_blocked = true` |
| Usuário que saiu da empresa | anonimizado: nome e e-mail trocados por "usuário removido", conta bloqueada em definitivo | `anonymized_at` |
| Convite | cancelado | `canceled_at` |
| Reserva | cancelada ou recusada, com motivo | `status` + `status_reason` |
| Participante | saída registrada, não removida | `left_at` |

A anonimização resolve a LGPD **substituindo o dado pessoal no próprio registro**: as chaves estrangeiras continuam apontando para o mesmo usuário, então reservas passadas e auditoria seguem íntegras, sem nome nem e-mail de quem saiu.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **`DELETE` de verdade** | Arrastaria reservas e registros de auditoria (ou deixaria chaves órfãs), destruindo o histórico que o RNF18 exige. |
| **`deleted_at` genérico em todas as tabelas** | Esconde a diferença entre situações que não são a mesma: recurso inativo volta a ser usado (RF70); usuário bloqueado continua consultando; anonimizado não volta nunca. Um campo só levaria a regras erradas. |
| **Tabela de arquivo morto** | Duplicaria o esquema e as consultas, para um volume que não justifica (RNF13). |
| **Apagar o usuário e manter o nome copiado nas reservas** | Perderia a auditoria e os vínculos, e ainda deixaria o nome espalhado em vários lugares — o oposto do que a LGPD pede. |

## Consequências

- **Toda consulta de listagem filtra o estado.** Recurso inativo não aparece para reservar; usuário anonimizado não autentica. Esquecer o filtro é o erro típico deste desenho.
- A reativação de recurso **não recria reservas**: ela avisa os donos das reservas canceladas na inativação, e cada um decide se reserva de novo (RF70). Fora do MVP recriar automaticamente.
- `USERS.email` é único, e o e-mail do anonimizado continua ocupando o registro. Reaproveitar o endereço de alguém que voltou à empresa exige decisão nova.
- A anonimização **não pode ser desfeita**, então a ação pede confirmação explícita.
- O e-mail aparece mascarado na exibição (RF82) e **também gravado mascarado** na auditoria, inclusive para o admin (RNF30).
- **Revisita isso:** se houver exigência legal de expurgo definitivo, que é diferente de anonimização.
