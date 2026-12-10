# Falqon: glossário (v1.0)

A documentação e a interface estão em **português**; o código, em **inglês**. Este arquivo é a ponte. Antes de nomear qualquer coisa nova, confira aqui; se não existir, acrescente antes de escrever o código.

Sem este arquivo, o mesmo conceito aparece como `booking` num lugar e `reservation` em outro.

## 1. Entidades

| Português | Código | Tabela | Observação |
|---|---|---|---|
| usuário | `User` | `users` | pessoa com acesso |
| equipe | `Team` | `teams` | |
| gerente da equipe | `TeamManager` | `team_managers` | vínculo muitos-para-muitos |
| convite | `Invitation` | `invitations` | |
| recuperação de senha | `PasswordReset` | `password_resets` | |
| transferência de colaborador | `TeamTransfer` | `team_transfers` | mudança de equipe com aceite |
| passagem ou integração de equipe | `TeamManagerRequest` | `team_manager_requests` | pedido entre gerentes |
| recurso | `Resource` | `resources` | |
| reserva | `Reservation` | `reservations` | **nunca** `booking` |
| participante | `ReservationParticipant` | `reservation_participants` | |
| controle de status da reserva | `ReservationStatusControl` | `reservation_status_control` | fonte de verdade do estado |
| agenda (lado de leitura) | `ReservationAgendaView` | `reservation_agenda_view` | tabela desnormalizada |
| notificação | `Notification` | `notifications` | |
| log de auditoria | `AuditLog` | `audit_logs` | |
| horário de funcionamento | `BusinessHours` | `business_hours` | |
| regras por categoria | `CategoryRules` | `category_rules` | antecedência e limite |

## 2. Perfis

| Português | Código (`user_role`) |
|---|---|
| administrador, admin | `admin` |
| gerente | `manager` |
| colaborador | `collaborator` |

Nunca `employee`, `member` nem `user` para colaborador: `user` é qualquer pessoa com acesso, nos três níveis.

## 3. Categorias de recurso

| Português | Código (`resource_category`) |
|---|---|
| sala | `room` |
| estação de trabalho | `workstation` |
| veículo | `vehicle` |
| equipamento | `equipment` |

Sala, estação e veículo são **individuais** (`is_exclusive = true`); equipamento é por quantidade de unidades.

**Mapas de reserva e listas (ADR 0016, RNF35):**

| Português | Código | Significado |
|---|---|---|
| tipo de espaço | `layout` | `single`, `shared_table` ou `meeting`: define o mapa mostrado |
| modo de ocupação | `occupancy_mode` | `exclusive` ou `shared_seats` (mesa com lugares) |
| mesa compartilhada | `shared_table` | estação de trabalho com total de lugares (2 ou mais), várias reservas simultâneas |
| ocupação do dia | `occupancy` | lugares do recurso numa data: total, ocupados, de quem (se visível) e "meu" |
| mapa do espaço | `SpaceMap` | desenho do ambiente com lugares livres, ocupados e meus |
| caixa de periféricos | | ícone e lista dos equipamentos disponíveis |
| paginação | `page`, `pageSize`, `Paged` | 10 itens por página (RNF35) |

## 4. Estados e tipos

| Português | Código |
|---|---|
| pendente | `pending` |
| confirmada | `confirmed` |
| recusada | `refused` |
| cancelada | `canceled` |
| aceita (pedido) | `accepted` |
| passar equipe | `handover` |
| integrar gerente | `join` |
| por horário | `hourly` |
| por dia | `daily` |
| ação de usuário | `action` |
| recusa por regra | `refusal` |
| ação automática | `automatic` |
| erro técnico | `error` |

"Em andamento" e "concluída" **não são estados**: derivam do horário atual. No código, `isOngoing` e `isFinished`, calculados, nunca gravados.

## 5. Campos e conceitos recorrentes

| Português | Código | Onde |
|---|---|---|
| dono da reserva | `ownerId` | quem a reserva pertence |
| quem criou | `createdById` | gerente ou admin reservando em nome de outro |
| quem aprovou | `approvedById` | |
| ocupa o horário | `occupiesSlot` | `true` em pendente e confirmada |
| é individual | `isExclusive` | alimenta a restrição de exclusão |
| bloqueado | `isBlocked` | bloqueia reservas, não a consulta |
| anonimizado | `anonymizedAt` | Na interface, a ação aparece como "Excluir" e o evento como "Usuário excluído"; o comportamento é a anonimização (RF81). |
| troca obrigatória de senha | `mustChangePassword` | |
| chave do comando | `commandId` | idempotência da criação de reserva |
| versão | `version` | controle otimista na alteração |
| antecedência máxima | `maxAdvanceDays` | |
| limite de reservas ativas | `maxActiveReservations` | |
| duração máxima | `maxHours` | |
| capacidade | `capacity` | sala: pessoas; veículo: lugares |
| quantidade de unidades | `quantity` | equipamento |
| prévia de impacto | `impactPreview` | lista o que será cancelado |
| conflito de pessoa | `personConflict` | mesma pessoa em dois lugares |
| escopo de equipe | `teamScope` | o que o gerente alcança |
| máscara de e-mail | `maskEmail` | `jo***@empresa.com` |
| calendário da agenda | `Agenda` | `components/shared/agenda/` |
| desenho 3D da categoria e da equipe | `CategoryArt`, `TeamArt` | ilustração decorativa, sem requisito próprio |
| reservar em nome de | `onBehalf` | gerente e admin (RF24) |
| próximas / anteriores | `upcoming` / `past` | filtro das listas de reservas |

## 6. Telas e rotas

A URL fica em português (é o que o usuário vê); a pasta da feature, em inglês.

| Tela | Rota (URL) | Feature |
|---|---|---|
| início, com as próximas reservas | `/` | `auth` |
| entrar | `/login` | `auth` |
| troca obrigatória de senha | `/trocar-senha` | `auth` |
| esqueci minha senha | `/esqueci-senha` | `auth` |
| redefinir senha | `/redefinir-senha/$token` | `auth` |
| aceitar convite | `/convite/$token` | `auth` |
| recursos | `/recursos` | `resources` |
| agenda do recurso | `/recursos/$id` | `reservations` |
| reservas (minhas e da equipe) | `/reservas` | `reservations` |
| nova reserva | `/reservas/nova` | `reservations` |
| detalhe da reserva | `/reservas/$id` | `reservations` |
| pendências | `/pendencias` | `pending` |
| equipes | `/equipes` | `teams` |
| usuários | `/usuarios` | `users` |
| notificações | `/notificacoes` | `notifications` |
| perfil | `/perfil` | `profile` |
| auditoria | `/auditoria` | `audit` |
| configurações | `/configuracoes` | `settings` |
| vitrine dos componentes (só em desenvolvimento) | `/componentes` | `preview` |

## 7. Termos proibidos

| Não use | Use |
|---|---|
| `booking`, `schedule` (como entidade) | `Reservation` |
| `employee`, `member` (como perfil) | `collaborator` |
| `delete`, `remove` (em registro de domínio) | `deactivate`, `block`, `anonymize` |
| `rejected` | `refused` |
| `desk` | `workstation` |
| `car` | `vehicle` |
| `group` | `team` |
| `permission` (como entidade) | `role` + `teamScope` |
