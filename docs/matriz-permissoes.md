# Falqon: matriz de permissões (v1.0)

Quem pode fazer o quê. Derivado de `docs/casos-de-uso.md` (seções 1 e 3) e `docs/requisitos.md`. É a referência para o guard de perfil e para os helpers de `api/src/common/access/`.

**A API decide sempre.** Esconder menu ou rota no front é só conforto de navegação (RNF02).

Legenda:

| Símbolo | Significa |
|---|---|
| ✅ | pode, sem restrição de escopo |
| 🟡 | pode, **só no próprio escopo** (a coluna "escopo do gerente" diz qual) |
| 🔸 | pode, **só no que é dele** (própria reserva, próprio perfil) |
| ❌ | não pode |

## 1. Acesso e perfil

| Ação | UC/RF | Colaborador | Gerente | Admin |
|---|---|---|---|---|
| Autenticar | UC01 | ✅ | ✅ | ✅ |
| Recuperar senha | UC24 | ✅ | ✅ | ✅ |
| Editar próprio nome e senha | UC33, RF66 | 🔸 | 🔸 | 🔸 |
| Alterar e-mail ou nível de alguém | RF66 | ❌ | ❌ | ✅ |
| Convidar colaborador | UC02, RF04 | ❌ | 🟡 entra na equipe dele | ✅ |
| Convidar gerente | RF05 | ❌ | ❌ | ✅ |
| Reenviar ou cancelar convite | UC31, RF64 | ❌ | 🟡 os que ele enviou | ✅ |
| Promover ou rebaixar | UC04, RF07 | ❌ | ❌ | ✅ |
| Bloquear ou desbloquear | UC05, RF08 | ❌ | ❌ | ✅ |
| Anonimizar | UC34, RF81 | ❌ | ❌ | ✅ |
| Consultar usuários | UC27 | ❌ | 🟡 membros das equipes dele + sem equipe | ✅ com filtro por equipe |
| Ver e-mail sem máscara | RF82 | 🔸 o próprio | 🔸 o próprio | ✅ |

Há um único administrador: ninguém é promovido a esse nível, e a conta dele não pode ser rebaixada, bloqueada nem anonimizada (RF07).

## 2. Equipes

| Ação | UC/RF | Colaborador | Gerente | Admin |
|---|---|---|---|---|
| Criar equipe | UC25, RF54 | ❌ | ✅ vira gerente dela (até 3) | ✅ |
| Editar equipe | UC25 | ❌ | 🟡 | ✅ |
| Definir gerentes de uma equipe | RF53 | ❌ | ❌ | ✅ sem limite |
| Passar equipe ou integrar gerente | UC26, RF56 | ❌ | 🟡 | ✅ |
| Aceitar ou recusar passagem/integração | UC26, RF57 | ❌ | 🔸 quando é o destinatário | ✅ |
| Adicionar colaborador **sem equipe** | UC28, RF52 | ❌ | 🟡 | ✅ |
| Adicionar colaborador que já tem equipe | RF52 | ❌ | ❌ usa transferência | ✅ move direto |
| Remover usuário de equipe | UC06, RF09 | ❌ | ❌ | ✅ |
| Solicitar transferência | UC07, RF11 | ❌ | 🟡 origem ou destino | ✅ move direto |
| Aceitar ou recusar transferência | UC08, RF12 | ❌ | 🟡 a outra ponta | ✅ |
| Cancelar transferência pendente | UC32, RF67 | ❌ | 🔸 quem solicitou | ✅ |
| Confirmar leitura da mudança de equipe | UC09, RF13 | 🔸 | 🔸 | 🔸 |

## 3. Recursos e configurações

| Ação | UC/RF | Colaborador | Gerente | Admin |
|---|---|---|---|---|
| Consultar recursos e agenda | UC13 | ✅ | ✅ | ✅ |
| Cadastrar ou editar recurso | UC10, RF15 | ❌ | ❌ | ✅ |
| Inativar recurso | UC11, RF18 | ❌ | ❌ | ✅ com prévia |
| Reativar recurso | UC30, RF70 | ❌ | ❌ | ✅ |
| Configurar funcionamento, antecedência, limites | UC12, RF20 | ❌ | ❌ | ✅ com prévia |
| Consultar auditoria | UC23, RF45 | ❌ | ❌ | ✅ |

## 4. Reservas

| Ação | UC/RF | Colaborador | Gerente | Admin |
|---|---|---|---|---|
| Criar reserva para si | UC14, RF24 | ✅ | ✅ | ✅ |
| Criar em nome de outro | UC14, RF24 | ❌ | 🟡 colaboradores das equipes dele | ✅ qualquer usuário |
| Limite de reservas ativas | RF25 | sim | sim | **não** |
| Reserva aprovada automaticamente | RF30 | ❌ precisa de aprovação | ✅ | ✅ |
| Aprovar ou recusar | UC16, RF30 | ❌ | 🟡 equipe do solicitante | ✅ todas + "sem gerente" (RF84) |
| Alterar reserva sem aprovação | UC17, RF36 | 🔸 as próprias | 🟡 | ✅ |
| Alterar reserva que exige aprovação | RF36 | ❌ | 🟡 | ✅ |
| Cancelar | UC18, RF75 | 🔸 até o início | 🟡 a qualquer momento | ✅ a qualquer momento |
| Escolher participantes | UC15, RF59 | 🟡 só da própria equipe | 🟡 das equipes dele | ✅ qualquer usuário |
| Adicionar/remover participante | UC15, RF74 | 🔸 nas próprias, até 1 h antes | 🟡 | ✅ |
| Sair de reserva coletiva | UC19, RF34 | 🔸 até 1 h antes | 🔸 | 🔸 |
| Minhas reservas (com participações) | UC20, RF38 | 🔸 | 🔸 | 🔸 |
| Reservas da equipe, com nome de quem reservou | UC21, RF39 | ❌ | 🟡 | ✅ todas |
| Ver nome nas reservas de outros | RF40 | ❌ só "ocupado" | 🟡 nas equipes dele | ✅ |
| Pendências | UC29, RF61 | ❌ | 🟡 das equipes dele | ✅ todas |

## 5. Escopo do gerente

O 🟡 sempre significa uma destas três coisas, conferidas no service:

| Helper | Pergunta | Usado em |
|---|---|---|
| `isManagerOf(userId, teamId)` | ele gerencia esta equipe? | editar equipe, pendências, reservas da equipe |
| `canActOnUser(managerId, targetUserId)` | o alvo é membro de alguma equipe dele? | reservar em nome de, alterar, cancelar, aprovar |
| `canAddParticipant(actorId, participantId)` | o participante está no alcance de quem reserva? | participantes (RF59) |

Limites do gerente:

- no máximo **3 equipes** (RF55), reconferido no aceite (RNF24);
- só adiciona diretamente colaborador **sem equipe** (RF52);
- não gerencia usuários fora das equipes dele, exceto ver a lista de colaboradores sem equipe (RF51);
- para escolher o destino de um pedido, vê só o nome das equipes e dos outros gerentes; para pedir uma transferência, vê nome e equipe atual dos colaboradores, sem e-mail (RF11).

## 6. O que o bloqueio muda

O usuário bloqueado (`is_blocked`) mantém **todo o acesso de consulta** e perde **todos os comandos de reserva** (RF80):

| Pode | Não pode |
|---|---|
| entrar, ver agenda, ver minhas reservas, ver notificações, editar o próprio perfil | criar reserva, alterar reserva, entrar como participante |

A verificação é feita a cada ação de reserva, então o bloqueio vale na hora, sem novo login (RNF05). Anonimizado (`anonymized_at`) não autentica.

## 7. Aprovação: quem decide o quê

| Situação | Precisa de aprovação? | Quem aprova |
|---|---|---|
| Sala com capacidade > 1 | sim (RF28) | gerente da equipe do dono, ou admin |
| Veículo | sim (RF28) | gerente da equipe do dono, ou admin |
| Sala de capacidade 1 | não | — confirmada direto |
| Estação de trabalho | não | — |
| Equipamento | não | — |
| Solicitante é gerente ou admin | não (RF30) | aprovada automaticamente |
| Dono sem equipe | sim | **admin**, marcada como "sem gerente" (RF84) |

Prazo: se não for aprovada até **1 hora antes do início**, o sistema cancela com o motivo "não aprovada a tempo" (RF73).
