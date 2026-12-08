# Falqon: diagramas de casos de uso, estados e fluxos (v1.0)

Base: `docs/casos-de-uso.md` e `docs/arquitetura.md` (seção 9). Este documento desenha o que os outros descrevem em texto. Nada aqui inventa regra: toda caixa aponta para um UC ou RF.

## 1. Atores e casos de uso

Herança de permissões: o gerente faz tudo o que o colaborador faz, nas próprias equipes; o administrador faz tudo, em todo o sistema.

```mermaid
flowchart LR
  C(["Colaborador"])
  G(["Gerente"])
  A(["Administrador"])
  S(["Sistema<br/>agendador"])

  subgraph Acesso["Acesso e perfil"]
    UC01["UC01 autenticar"]
    UC03["UC03 criar senha pelo convite"]
    UC24["UC24 recuperar senha"]
    UC33["UC33 editar próprio perfil"]
  end

  subgraph Reservas["Reservas"]
    UC13["UC13 consultar recursos e agenda"]
    UC14["UC14 criar reserva"]
    UC17["UC17 alterar reserva"]
    UC18["UC18 cancelar reserva"]
    UC19["UC19 sair de reserva coletiva"]
    UC20["UC20 minhas reservas"]
    UC15["UC15 participantes"]
  end

  subgraph Gestao["Gestão de equipe"]
    UC02["UC02 convidar usuário"]
    UC31["UC31 reenviar/cancelar convite"]
    UC25["UC25 criar/editar equipe"]
    UC26["UC26 passar/integrar equipe"]
    UC28["UC28 adicionar sem equipe"]
    UC07["UC07 solicitar transferência"]
    UC08["UC08 decidir transferência"]
    UC32["UC32 cancelar transferência"]
    UC16["UC16 aprovar/recusar reserva"]
    UC21["UC21 reservas da equipe"]
    UC27["UC27 consultar usuários"]
    UC29["UC29 pendências"]
  end

  subgraph Admin["Administração"]
    UC04["UC04 promover/rebaixar"]
    UC05["UC05 bloquear/desbloquear"]
    UC34["UC34 anonimizar"]
    UC06["UC06 remover de equipe"]
    UC10["UC10 cadastrar/editar recurso"]
    UC11["UC11 inativar recurso"]
    UC30["UC30 reativar recurso"]
    UC12["UC12 configurar sistema"]
    UC23["UC23 auditoria"]
  end

  UC09["UC09 confirmar mudança de equipe"]
  UC22["UC22 notificações"]
  AUTO["RF73 cancelar pendente<br/>a 1 h do início"]

  C --> Acesso
  C --> Reservas
  C --> UC09
  C --> UC22
  G --> Gestao
  A --> Admin
  S --> AUTO
```

Leitura rápida: o **colaborador** só mexe no que é dele; o **gerente** decide pendências e vê nomes nas próprias equipes; o **administrador** configura o sistema e aprova quem não tem gerente (RF84); o **agendador** é o único ator não humano, e só faz o cancelamento por prazo.

## 2. Estados da reserva

O estado vive só em `RESERVATION_STATUS_CONTROL`. "Em andamento" e "concluída" não são gravados: derivam do horário atual.

```mermaid
stateDiagram-v2
  [*] --> pending: criar reserva que exige aprovação<br/>(sala capacidade > 1, veículo) — RF28
  [*] --> confirmed: criar reserva que não exige aprovação,<br/>ou pedida por gerente/admin — RF28, RF30

  pending --> confirmed: aprovar (gerente da equipe ou admin)<br/>falta mais de 1 h para o início — UC16
  pending --> refused: recusar, com motivo opcional — UC16
  pending --> canceled: cancelar pelo dono, gerente ou admin — UC18
  pending --> canceled: automático a 1 h do início<br/>"não aprovada a tempo" — RF73
  confirmed --> canceled: cancelar — UC18
  confirmed --> canceled: impacto (inativação, edição,<br/>funcionamento, bloqueio) — RF08, RF18, RF69, RF71

  refused --> [*]
  canceled --> [*]

  note right of pending
    occupies_slot = true
    o horário já está bloqueado (RF29)
  end note
  note right of refused
    occupies_slot = false
    horário liberado
  end note
```

| Estado | `occupies_slot` | Significa |
|---|---|---|
| `pending` | `true` | aguardando aprovação, horário já bloqueado |
| `confirmed` | `true` | valendo |
| `refused` | `false` | recusada na aprovação, horário liberado |
| `canceled` | `false` | cancelada por pessoa ou pelo sistema, horário liberado |

## 3. Criar reserva (UC14)

```mermaid
sequenceDiagram
  autonumber
  participant F as Front
  participant C as Comando criar reserva
  participant DB as PostgreSQL
  F->>C: POST /api/reservations<br/>(command_id, recurso, período, participantes)
  C->>DB: command_id já existe?
  DB-->>C: existe → devolve o resultado anterior (RNF07)
  C->>C: perfil, bloqueio, escopo<br/>(em nome de quem, participantes da equipe)
  C->>C: regras puras: funcionamento, antecedência,<br/>duração, capacidade
  C->>DB: BEGIN
  C->>DB: trava recurso (FOR UPDATE)
  C->>DB: trava pessoas (advisory lock, por id crescente)
  C->>DB: limite de reservas ativas, disponibilidade /<br/>unidades, conflito de pessoa
  C->>DB: grava RESERVATIONS, PARTICIPANTS,<br/>STATUS_CONTROL (pending ou confirmed)
  C->>DB: atualiza AGENDA_VIEW, cria notificações,<br/>grava auditoria
  C->>DB: COMMIT
  C-->>F: 201 com a reserva
  Note over C,F: Regra violada em qualquer ponto: ROLLBACK,<br/>auditoria de recusa e erro 409 ou 422
```

Ordem das travas, em qualquer comando: **recursos (por id) → pessoas (por id)**. Sempre crescente, para não haver deadlock.

## 4. Aprovar ou recusar (UC16)

```mermaid
flowchart TD
  A["Gerente ou admin decide"] --> B{"É gerente da equipe<br/>do dono, ou admin?"}
  B -->|não| B1["403 FORBIDDEN_SCOPE"]
  B -->|sim| C{"Falta mais de 1 h<br/>para o início?"}
  C -->|não| C1["422 APPROVAL_DEADLINE_PASSED"]
  C -->|sim| D{"Status ainda é pending?"}
  D -->|não| D1["409 com o estado atual"]
  D -->|sim| E{"Aprovar ou recusar?"}
  E -->|aprovar| F["status = confirmed<br/>occupies_slot continua true"]
  E -->|recusar| G["status = refused, motivo opcional<br/>occupies_slot = false, horário liberado"]
  F --> H["Mesma transação:<br/>AGENDA_VIEW, notificação ao dono, auditoria"]
  G --> H
```

A checagem do prazo no comando de aprovar existe para não depender da rotina: mesmo no intervalo de até um minuto entre execuções do agendador, nenhuma reserva é aprovada fora do prazo (arquitetura 5.2).

## 5. Ação com impacto em reservas (UC11, UC10, UC12, UC05, UC34)

Um fluxo para cinco situações: inativar recurso, editar recurso, mudar o funcionamento, bloquear e anonimizar. Implementado uma única vez, em `reservation-impact/`.

```mermaid
sequenceDiagram
  autonumber
  participant A as Admin
  participant API as API
  participant DB as PostgreSQL
  A->>API: GET prévia do impacto
  API->>DB: busca reservas futuras afetadas
  API-->>A: lista das reservas (dono, recurso, período)
  A->>API: POST executar (confirmado)
  API->>DB: BEGIN
  API->>DB: trava recursos e pessoas envolvidos
  API->>DB: refaz a busca das afetadas (RNF28)
  API->>DB: aplica a mudança (is_active, horário, bloqueio…)
  API->>DB: cancela cada afetada com o motivo<br/>mantém a que está em andamento
  API->>DB: AGENDA_VIEW, notificações agrupadas,<br/>auditoria tipo automática
  API->>DB: COMMIT
  API-->>A: resultado com o que foi cancelado
```

A prévia é informativa: a lista que vale é a refeita dentro da transação. Entre ver e confirmar, alguém pode ter criado outra reserva.

## 6. Convite e primeiro acesso (UC02, UC03)

```mermaid
sequenceDiagram
  autonumber
  participant I as Admin ou gerente
  participant API as API
  participant M as Mailpit / SMTP
  participant N as Convidado
  I->>API: POST convite (e-mail, nível, equipe)
  API->>API: e-mail não cadastrado? sem convite ativo?
  API->>API: grava convite com hash do token, 7 dias
  API->>M: envia o e-mail com o link
  Note over API,M: Falha no envio: o convite fica gravado,<br/>o erro vai para a auditoria, e dá para reenviar
  N->>API: GET validar token
  API-->>N: válido / vencido / já usado
  N->>API: POST aceitar (senha nova)
  API->>API: cria o usuário (com equipe, se houver),<br/>marca o convite como aceito, abre a sessão
  API-->>N: entra no sistema
```

O gerente só convida colaborador, e o convidado entra na equipe dele (RF04). Só o admin convida gerente (RF05).

## 7. Mudança de equipe (UC07, UC08, UC09)

```mermaid
flowchart TD
  A["Gerente de origem ou de destino<br/>solicita transferência"] --> B{"Já existe pendente<br/>para este colaborador?"}
  B -->|sim| B1["422 TRANSFER_ALREADY_PENDING"]
  B -->|não| C["Pendente: conta como o aceite<br/>da equipe de quem pediu"]
  C --> D{"Gerente da outra ponta"}
  D -->|recusa| E["status = refused, motivo opcional<br/>nada muda"]
  D -->|cancelada por quem pediu| E2["status = canceled"]
  D -->|aceita| F["Mesma transação"]
  F --> F1["muda USERS.team_id"]
  F --> F2["reservas pendentes vão para a fila<br/>da nova equipe, ou do admin (RF83)"]
  F --> F3["confirmadas continuam confirmadas"]
  F --> F4["atualiza team_id na AGENDA_VIEW"]
  F --> F5["popup para o colaborador (UC09)<br/>avisos para gerentes e membros do destino"]
  F --> F6["auditoria"]
```

O admin move direto, sem aceite (RF10). O limite de 3 equipes por gerente é reconferido no aceite, não só no envio (RNF24).

## 8. Cancelamento automático por prazo (RF73)

```mermaid
flowchart LR
  T["@nestjs/schedule<br/>a cada minuto"] --> Q["busca pending com<br/>início em até 1 hora"]
  Q --> U["cancela em bloco:<br/>motivo 'não aprovada a tempo'"]
  U --> V["occupies_slot = false<br/>horário liberado"]
  V --> W["AGENDA_VIEW, notificação<br/>a quem pediu, auditoria automática"]
```

Com uma única instância da API, a rotina roda uma vez por minuto e não precisa de trava contra execução dupla.

## 9. Sessão e autorização em duas etapas

```mermaid
flowchart TD
  R["Requisição com cookie httpOnly (JWT, 8 h)"] --> G1["Guard de sessão:<br/>lê o usuário no banco a cada chamada"]
  G1 -->|sem sessão| E1["401"]
  G1 --> C1{"anonymized_at?"}
  C1 -->|sim| E2["401, não autentica"]
  C1 -->|não| C2{"must_change_password?"}
  C2 -->|sim| E3["só libera trocar senha e logout (RF47)"]
  C2 -->|não| G2["Guard de perfil: o nível que a rota exige"]
  G2 -->|insuficiente| E4["403"]
  G2 --> S["Service: escopo de equipe<br/>(common/access)"]
  S -->|fora do escopo| E5["403 FORBIDDEN_SCOPE"]
  S --> C3{"É comando de reserva<br/>e o usuário está bloqueado?"}
  C3 -->|sim| E6["403 USER_BLOCKED (RF80)"]
  C3 -->|não| OK["executa"]
```

Ler o usuário no banco a cada requisição é o que faz mudança de nível, bloqueio e anonimização valerem na hora, sem novo login (RNF05).
