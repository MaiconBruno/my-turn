# Falqon: modelagem do banco (v1.2)

Base: `docs/casos-de-uso.md` (seção 4) e `docs/arquitetura.md` (seções 5 e 10). Este documento é a **fonte única da modelagem** e espelha o `api/prisma/schema.prisma`. Toda migração Prisma atualiza este arquivo na mesma tarefa.

Os ajustes propostos na seção 10 da arquitetura **já estão aplicados aqui**: `is_exclusive`, a restrição de exclusão, os enums e os índices únicos parciais.

Histórico:
- v1.0 primeira versão consolidada, antes do `schema.prisma`.
- v1.1 `schema.prisma` e migrações criados (fase 2): nulidade, chaves estrangeiras e horário de funcionamento padrão (seção 2.14).
- v1.2 `RESOURCES.layout` e `RESOURCES.occupancy_mode` (ADR 0016, BE-31): tipo de espaço e modo de ocupação, com duas restrições `CHECK` (seções 2.6 e 4.4).

## 1. Diagrama de entidades

```mermaid
erDiagram
  TEAMS ||--o{ USERS : "colaboradores"
  TEAMS ||--o{ TEAM_MANAGERS : "gerentes"
  USERS ||--o{ TEAM_MANAGERS : "gerencia"
  USERS ||--o{ TEAMS : "cria"
  USERS ||--o{ INVITATIONS : "convida"
  TEAMS ||--o{ INVITATIONS : "destino"
  USERS ||--o{ PASSWORD_RESETS : "solicita"
  USERS ||--o{ TEAM_TRANSFERS : "movido"
  TEAMS ||--o{ TEAM_TRANSFERS : "origem e destino"
  TEAMS ||--o{ TEAM_MANAGER_REQUESTS : "passada ou integrada"
  USERS ||--o{ TEAM_MANAGER_REQUESTS : "envia e recebe"
  USERS ||--o{ RESERVATIONS : "reserva"
  RESOURCES ||--o{ RESERVATIONS : "recebe"
  RESERVATIONS ||--o{ RESERVATION_PARTICIPANTS : "tem"
  USERS ||--o{ RESERVATION_PARTICIPANTS : "participa"
  RESERVATIONS ||--|| RESERVATION_STATUS_CONTROL : "controla"
  RESOURCES ||--o{ RESERVATION_STATUS_CONTROL : "ocupa"
  RESERVATIONS ||--o| RESERVATION_AGENDA_VIEW : "projeta"
  USERS ||--o{ NOTIFICATIONS : "recebe"
  USERS ||--o{ AUDIT_LOGS : "executa"

  USERS { uuid id PK
    string name
    string email UK
    string password_hash
    enum role "admin, manager, collaborator"
    boolean is_blocked
    boolean must_change_password
    int session_version
    timestamptz anonymized_at
    uuid team_id FK "nulo = sem equipe"
    timestamptz created_at
    timestamptz updated_at }
  TEAMS { uuid id PK
    string name
    uuid created_by FK
    timestamptz created_at
    timestamptz updated_at }
  TEAM_MANAGERS { uuid team_id FK
    uuid user_id FK
    timestamptz created_at }
  TEAM_MANAGER_REQUESTS { uuid id PK
    uuid team_id FK
    uuid from_manager_id FK
    uuid to_manager_id FK
    enum type "handover, join"
    enum status "pending, accepted, refused, canceled"
    string reason
    timestamptz created_at
    timestamptz decided_at }
  INVITATIONS { uuid id PK
    string email
    enum role
    uuid team_id FK
    uuid invited_by FK
    string token_hash
    timestamptz expires_at
    timestamptz accepted_at
    timestamptz canceled_at
    timestamptz created_at }
  PASSWORD_RESETS { uuid id PK
    uuid user_id FK
    string token_hash
    timestamptz expires_at
    timestamptz used_at
    timestamptz created_at }
  TEAM_TRANSFERS { uuid id PK
    uuid user_id FK
    uuid from_team_id FK
    uuid to_team_id FK
    uuid requested_by FK
    enum status "pending, accepted, refused, canceled"
    uuid from_manager_id FK
    uuid to_manager_id FK
    string reason
    timestamptz created_at
    timestamptz decided_at }
  RESOURCES { uuid id PK
    string name
    string description
    enum category "room, workstation, vehicle, equipment"
    enum layout "single, shared_table, meeting"
    enum occupancy_mode "exclusive, shared_seats"
    boolean is_active
    string location
    int capacity "sala: pessoas; veiculo: lugares"
    string plate
    string model
    int quantity
    enum booking_mode "hourly, daily"
    int max_hours
    timestamptz created_at
    timestamptz updated_at }
  RESERVATIONS { uuid id PK
    uuid resource_id FK
    uuid owner_id FK
    uuid created_by FK
    uuid approved_by FK
    timestamptz start_at
    timestamptz end_at
    int quantity
    timestamptz created_at
    timestamptz updated_at }
  RESERVATION_PARTICIPANTS { uuid reservation_id FK
    uuid user_id FK
    timestamptz added_at
    timestamptz left_at }
  RESERVATION_STATUS_CONTROL { uuid id PK
    uuid reservation_id FK UK
    uuid resource_id FK
    timestamptz period_start
    timestamptz period_end
    enum status "pending, confirmed, refused, canceled"
    string status_reason
    boolean occupies_slot
    boolean is_exclusive
    string command_id UK
    int version
    timestamptz updated_at }
  RESERVATION_AGENDA_VIEW { uuid reservation_id PK
    uuid resource_id
    string resource_name
    enum category
    timestamptz start_at
    timestamptz end_at
    enum status
    uuid owner_id
    string owner_name
    uuid team_id
    json participant_ids }
  NOTIFICATIONS { uuid id PK
    uuid user_id FK
    enum type
    string message
    json payload
    timestamptz read_at
    timestamptz created_at }
  AUDIT_LOGS { uuid id PK
    enum type "action, refusal, automatic, error"
    enum area "users, teams, resources, reservations, settings"
    uuid actor_id FK "nulo em acao automatica"
    string action
    string entity
    uuid entity_id
    json details
    string request_id
    timestamptz created_at }
  BUSINESS_HOURS { int weekday PK
    time opens_at
    time closes_at }
  CATEGORY_RULES { enum category PK
    int max_advance_days
    int max_active_reservations }
```

## 2. Tabelas, uma a uma

### 2.1 `USERS`

Pessoa com acesso ao sistema. Nunca excluída: bloqueada (`is_blocked`) ou anonimizada (`anonymized_at`).

| Coluna | Tipo | Notas |
|---|---|---|
| `id` | uuid PK | |
| `name` | text | "usuário removido" depois da anonimização |
| `email` | citext **único** | único por causa do RF65. Mascarado na exibição (RF82) |
| `password_hash` | text | bcrypt; só o hash (RNF01) |
| `role` | `user_role` | `admin`, `manager`, `collaborator` |
| `is_blocked` | boolean, padrão `false` | bloqueia reservas, não a consulta (RF80) |
| `must_change_password` | boolean, padrão `false` | trava o sistema na tela de troca (RF47) |
| `session_version` | int, padrão `1` | incrementado na troca ou redefinição de senha, encerra as outras sessões |
| `anonymized_at` | timestamptz, nulo | marcado define bloqueio definitivo e impede autenticar (RF81) |
| `team_id` | uuid FK → `TEAMS`, nulo | nulo = colaborador sem equipe (RF14) |

- `session_version`: trocar ou redefinir a senha encerra as outras sessões. Validado em 2026-12-08 (ponto 3 da seção 13 da arquitetura).
- Um colaborador pertence a **no máximo uma** equipe, daí `team_id` na própria tabela. O vínculo de **gerente** é muitos-para-muitos, em `TEAM_MANAGERS`.

### 2.2 `TEAMS` e `TEAM_MANAGERS`

| Tabela | Notas |
|---|---|
| `TEAMS` | `created_by` guarda quem criou (admin ou o próprio gerente) |
| `TEAM_MANAGERS` | PK composta (`team_id`, `user_id`). Permite vários gerentes por equipe e várias equipes por gerente |

O limite de **3 equipes por gerente** (RF55) é regra de negócio, validada no service e reconferida no aceite (RNF24). O admin não está sujeito ao limite ao vincular. Não há constraint no banco, porque o limite depende do papel de quem age.

A regra "equipe sempre com gerente" (RF79) também é de service: o último gerente não sai sem substituto.

### 2.3 `INVITATIONS`

| Coluna | Notas |
|---|---|
| `token_hash` | só o hash do token enviado por e-mail (RNF04) |
| `expires_at` | 7 dias a partir da criação (RF63) |
| `accepted_at` / `canceled_at` | nulos = convite ativo |

Um convite está **ativo** quando `accepted_at IS NULL AND canceled_at IS NULL`. O reenvio cancela o anterior e cria outro na mesma transação (RF64).

### 2.4 `PASSWORD_RESETS`

`expires_at` = 1 hora (RF48). Cada novo pedido invalida os links anteriores do mesmo usuário: os registros pendentes recebem `used_at` na mesma transação.

### 2.5 `TEAM_TRANSFERS` e `TEAM_MANAGER_REQUESTS`

Pedidos com decisão em duas pontas. `requested_by` indica quem iniciou, e o pedido já conta como o aceite da equipe de quem pediu (RF12). `reason` guarda o motivo opcional da recusa (RF62).

`TEAM_MANAGER_REQUESTS.type` distingue **passar** a equipe (`handover`: quem envia sai) de **integrar** outro gerente (`join`: os dois ficam) — RF56.

### 2.6 `RESOURCES`

Tabela única para as quatro categorias. Campos específicos ficam nulos nas categorias que não os usam:

| Categoria | Usa |
|---|---|
| `room` | `location`, `capacity` (pessoas) |
| `workstation` | `location` |
| `vehicle` | `plate`, `model`, `capacity` (lugares, informativo) |
| `equipment` | `quantity`, `booking_mode`, `max_hours` |

`is_active = false` é a inativação (RF18, RF19). Nada é excluído.

**Tipo de espaço e modo de ocupação (ADR 0016, RF87).** `layout` é `single` (padrão), `shared_table` ou `meeting`; `occupancy_mode` é `exclusive` (padrão) ou `shared_seats`. Os dois andam juntos: `shared_seats` só existe com `shared_table`.

| Tipo | Categoria | `capacity` | Ocupação |
|---|---|---|---|
| `single` | qualquer | sala: 1; estação: vazio; veículo: lugares (informativo) | `exclusive`: uma reserva por período, pela restrição de exclusão (4.2) |
| `meeting` | sala | maior que 1 | `exclusive`; o dono e os participantes ocupam os lugares (RF32) |
| `shared_table` | estação | total de lugares, **2 ou mais** | `shared_seats`: `is_exclusive = false` na reserva, fora da restrição de exclusão; o comando soma as ocupações do período (1 por reserva) com o recurso travado, como no equipamento (RF27), e recusa acima de `capacity` com `NO_SEATS_AVAILABLE` |

- A sala deriva o tipo da capacidade (RF31): mais de um lugar é `meeting`. A estação escolhe `single` ou `shared_table` **na criação, e não muda depois**, porque trocar com reservas feitas mudaria a ocupação delas. Veículo e equipamento são sempre `single`.
- Não há tabela de assento: o lugar é só contado, nunca escolhido.
- A migração converte as salas que já tinham `capacity` maior que 1 em `meeting`; o resto fica `single` e `exclusive`.

### 2.7 `RESERVATIONS`

Os dados da reserva, **sem status**: o estado vive só em `RESERVATION_STATUS_CONTROL`, para não haver duas fontes de verdade (RNF09).

| Coluna | Notas |
|---|---|
| `owner_id` | de quem é a reserva |
| `created_by` | quem criou (gerente ou admin podem reservar em nome de outro, RF24) |
| `approved_by` | nulo enquanto não decidida; nulo também quando não exige aprovação |
| `start_at` / `end_at` | timestamptz em UTC. Reserva por dia vira o intervalo do início do primeiro dia ao fim do último, em Brasília, convertido |
| `quantity` | unidades, só para equipamento (RF27) |

### 2.8 `RESERVATION_PARTICIPANTS`

PK composta (`reservation_id`, `user_id`). `added_at` e `left_at` registram entrada e saída; `left_at IS NULL` é participação ativa. Participação conta para o conflito de pessoa (RF33) e para a capacidade da sala, em que o dono também ocupa um lugar (RF32).

### 2.9 `RESERVATION_STATUS_CONTROL` — o coração da integridade

Única fonte de verdade do estado da reserva e da ocupação do horário.

| Coluna | Função |
|---|---|
| `reservation_id` **único** | uma linha de controle por reserva |
| `resource_id`, `period_start`, `period_end` | recurso e período ocupado, para checar sobreposição |
| `status` | `pending`, `confirmed`, `refused`, `canceled` |
| `status_reason` | motivo da recusa ou do cancelamento ("não aprovada a tempo", "recurso inativado") |
| `occupies_slot` | se o estado atual bloqueia o horário: `true` para `pending` e `confirmed`, `false` para `canceled` e `refused` (RF29) |
| `is_exclusive` | `true` para sala, estação e veículo; `false` para equipamento e mesa compartilhada. Preenchido pelo comando, alimenta a restrição de exclusão |
| `command_id` **único** | chave idempotente enviada pelo front: o mesmo pedido repetido devolve o primeiro resultado (RNF07) |
| `version` | controle otimista: a segunda alteração simultânea é recusada (RNF08) |
| `updated_at` | data da última mudança de estado |

**Máquina de estados.** `pending` → `confirmed`, `refused` ou `canceled`. `confirmed` → `canceled`. `refused` e `canceled` são finais. "Em andamento" e "concluída" **não são estados gravados**: derivam do horário atual. Diagrama em `docs/fluxos.md`.

### 2.10 `RESERVATION_AGENDA_VIEW` — lado de leitura

Tabela desnormalizada, **somente leitura** para a aplicação. Quem escreve é o lado do comando, na mesma transação (`projection/`), então a leitura nunca fica defasada.

Também é atualizada quando muda algo que ela copia: nome do recurso, nome do dono (inclusive na anonimização) e equipe do dono.

A regra de visibilidade ("ocupado" em vez do nome) **não** está na tabela: é aplicada na resposta da API, conforme o perfil de quem consulta (RNF03).

### 2.11 `NOTIFICATIONS`

Uma cópia por destinatário (RF44). A equipe envolvida, quando houver, vai no `payload`, junto com a lista completa de itens do aviso — o front mostra os 5 primeiros (RF43).

### 2.12 `AUDIT_LOGS`

| Coluna | Notas |
|---|---|
| `type` | `action`, `refusal`, `automatic`, `error` |
| `area` | `users`, `teams`, `resources`, `reservations`, `settings` |
| `actor_id` | nulo em ação automática |
| `details` | json com valor anterior e novo. **E-mail já mascarado** (RNF30) |
| `request_id` | liga o registro ao log técnico da aplicação (RNF29) |

Consultas e logins não são registrados. Excesso de requisições vai só para o log técnico.

### 2.13 `BUSINESS_HOURS` e `CATEGORY_RULES`

Configurações que o admin ajusta (RF20).

`BUSINESS_HOURS`: uma linha por dia da semana (`weekday` 0–6), com `opens_at` e `closes_at` em hora local de Brasília. Dia sem linha = fechado.

`CATEGORY_RULES`: uma linha por categoria, com os padrões do seed:

| Categoria | `max_advance_days` | `max_active_reservations` |
|---|---|---|
| `room` | 30 | 5 |
| `workstation` | 14 | 3 |
| `equipment` | 30 | 5 |
| `vehicle` | 90 | 1 |

O admin não tem limite de reservas ativas (RF25).

### 2.14 Convenções do `schema.prisma`

- Tabelas e colunas em `snake_case`; os campos no código em `camelCase` (`created_by` → `createdById`).
- Ids `uuid` gerados pelo banco (`gen_random_uuid()`).
- Toda chave estrangeira é `ON DELETE RESTRICT`: nada é apagado em cascata (RNF11).
- `INVITATIONS.email` também é `citext`, para o índice de convite ativo não diferenciar maiúsculas.
- Podem ser nulos: os campos de categoria em `RESOURCES` e a `description`; `quantity`, `approved_by`, `status_reason` das reservas; `team_id` de `USERS`, `INVITATIONS` e da agenda; `from_manager_id`, `to_manager_id`, `reason` e `decided_at` de `TEAM_TRANSFERS`; `reason` e `decided_at` de `TEAM_MANAGER_REQUESTS`; `actor_id`, `entity_id`, `details` e `request_id` da auditoria (há configuração sem id `uuid`).
- `TEAM_TRANSFERS.from_team_id` é obrigatório: colaborador sem equipe é adicionado direto, sem transferência (RF52).

## 3. Enums

Enums do Postgres, declarados no `schema.prisma`. Os valores são fixos e definidos pelo código: tabela de domínio só valeria se o admin pudesse criar valores, o que não está no escopo (ADR 0005).

| Enum | Valores |
|---|---|
| `user_role` | `admin`, `manager`, `collaborator` |
| `resource_category` | `room`, `workstation`, `vehicle`, `equipment` |
| `booking_mode` | `hourly`, `daily` |
| `reservation_status` | `pending`, `confirmed`, `refused`, `canceled` |
| `request_status` | `pending`, `accepted`, `refused`, `canceled` — serve a `TEAM_TRANSFERS` e `TEAM_MANAGER_REQUESTS` |
| `team_manager_request_type` | `handover`, `join` |
| `notification_type` | `team_changed`, `transfer_requested`, `transfer_decided`, `manager_request`, `manager_request_decided`, `approval_requested`, `approval_decided`, `reservation_changed`, `reservation_canceled`, `reservation_auto_canceled`, `participant_added`, `participant_removed`, `resource_deactivated`, `resource_reactivated`, `user_blocked` |
| `audit_type` | `action`, `refusal`, `automatic`, `error` |
| `audit_area` | `users`, `teams`, `resources`, `reservations`, `settings` |

`team_changed` é o tipo que exige confirmação explícita no popup (RF76), e só de quem mudou de equipe (`payload.userId` igual ao destinatário); para gerentes e colegas é um aviso comum (RF13).

## 4. Índices e restrições

### 4.1 Únicos e únicos parciais

| Tabela | Regra | Origem |
|---|---|---|
| `USERS` | `UNIQUE (email)` | RF65 |
| `RESERVATION_STATUS_CONTROL` | `UNIQUE (reservation_id)` | uma linha por reserva |
| `RESERVATION_STATUS_CONTROL` | `UNIQUE (command_id)` | RNF07 |
| `INVITATIONS` | `UNIQUE (email) WHERE accepted_at IS NULL AND canceled_at IS NULL` | um convite ativo por e-mail |
| `TEAM_TRANSFERS` | `UNIQUE (user_id) WHERE status = 'pending'` | RF68 |
| `TEAM_MANAGER_REQUESTS` | `UNIQUE (team_id, to_manager_id) WHERE status = 'pending'` | idempotência (arquitetura 5.3) |

Índices parciais não são expressáveis no `schema.prisma`: entram como **SQL manual** dentro da migração Prisma.

### 4.2 Restrição de exclusão — a rede de segurança

Impede dois períodos sobrepostos no mesmo recurso quando o horário está ocupado e o recurso é individual. Precisa da extensão `btree_gist`.

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE reservation_status_control
  ADD CONSTRAINT reservation_no_overlap
  EXCLUDE USING gist (
    resource_id WITH =,
    tstzrange(period_start, period_end, '[)') WITH &&
  )
  WHERE (occupies_slot AND is_exclusive);
```

- `[)` deixa uma reserva começar exatamente quando a outra termina.
- O `WHERE` é o que permite equipamento por quantidade e mesa compartilhada por lugares: eles têm `is_exclusive = false` e não entram na restrição — o controle deles é a soma de unidades ou de lugares, feita com o recurso travado.
- `is_exclusive` da reserva é `false` para equipamento **e** para recurso em `shared_seats`. A regra de conflito de pessoa (RF26) não depende dele: olha a categoria do recurso, então um lugar na mesa conta como estação.
- Essa restrição **não** substitui as travas da aplicação (arquitetura 5.1). Ela é a última linha de defesa: se ela disparar, a API devolve `SLOT_UNAVAILABLE`.

### 4.3 Índices de leitura (RNF12)

| Tabela | Índice |
|---|---|
| `RESERVATION_AGENDA_VIEW` | `(resource_id, start_at)`, `(owner_id, start_at)`, `(team_id, start_at)` |
| `RESERVATION_STATUS_CONTROL` | `(status, period_start)` — usado pela rotina de cancelamento automático |
| `NOTIFICATIONS` | `(user_id, read_at)` |
| `RESERVATION_PARTICIPANTS` | `(user_id)` — conflito de pessoa e "minhas reservas" |
| `AUDIT_LOGS` | `(type, area, created_at DESC)` |
| `USERS` | `(team_id)` |

### 4.4 Restrições `CHECK` de reforço

| Tabela | Regra | Origem |
|---|---|---|
| `RESERVATION_STATUS_CONTROL` | `period_end > period_start` | período vazio escaparia da exclusão (RNF06) |
| `RESERVATION_STATUS_CONTROL` | `occupies_slot = (status IN ('pending', 'confirmed'))` | RF29 |
| `BUSINESS_HOURS` | `weekday BETWEEN 0 AND 6` | RF20 |
| `RESOURCES` | `(layout = 'shared_table') = (occupancy_mode = 'shared_seats')` e, se `shared_table`, `category = 'workstation'` e `capacity >= 2` | RF87, ADR 0016 |
| `RESOURCES` | `layout = 'meeting'` só para `category = 'room'` com `capacity > 1` | RF31, ADR 0016 |

Também entram como SQL manual na migração.

## 5. Tempo e fuso

- Toda coluna de data é `timestamptz`, gravada em **UTC** (RNF19).
- `BUSINESS_HOURS.opens_at` / `closes_at` são `time` em hora local de Brasília: são configuração, não instante.
- Toda regra de calendário (funcionamento, antecedência, "1 hora antes") é calculada em `America/Sao_Paulo`, no `common/time` da API.
- Reserva por dia é gravada como o intervalo do início do primeiro dia ao fim do último dia em Brasília, convertido para UTC. Assim a checagem de sobreposição é a mesma para todas as categorias.

## 6. Dados iniciais

| Seed | Quando roda | O que cria |
|---|---|---|
| `prisma/seed.ts` | a cada subida da API, sem efeito colateral | o primeiro admin, **só se não existir nenhum** (RF46), com `must_change_password = true`; `BUSINESS_HOURS` e `CATEGORY_RULES` padrão |
| `prisma/seed-dev.ts` | só por `make seed-dev` | usuários, equipes e recursos de exemplo para testar as telas |

As credenciais do admin inicial vêm de variáveis de ambiente e nunca do código (RNF23): `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` e, opcional, `SEED_ADMIN_NAME`. O `seed-dev.ts` usa `SEED_DEV_PASSWORD` para os usuários de exemplo e recusa rodar com `NODE_ENV=production`.

Horário de funcionamento padrão: **segunda a sexta, 08:00–18:00** (a validar). O seed só o grava na primeira inicialização, na mesma transação que cria o admin: depois disso, dia sem linha (ou a tabela inteira vazia) é dia fechado pelo admin.

## 7. Pendências da modelagem

Nenhuma bloqueia o `schema.prisma`. Pontos que ainda dependem de validação com o time:

1. `USERS.session_version` — confirmado aqui como decidido (trocar a senha encerra as outras sessões); se for descartado, a coluna sai.
2. Nome final das colunas em inglês segue o `docs/glossario.md`; divergência encontrada ao escrever o schema se resolve lá primeiro.
