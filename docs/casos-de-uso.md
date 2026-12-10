# Falqon: casos de uso, regras de negócio e modelagem (v0.6)

Sistema web (responsivo para mobile) de gerenciamento e reserva de recursos compartilhados: salas, estações de trabalho, veículos e equipamentos. Este documento consolida o levantamento de escopo. A arquitetura (além do padrão CQRS descrito na modelagem) fica para a próxima fase.

Histórico:
- v0.4 fechou os furos críticos da revisão (primeiro admin, recuperação de senha, gestão de equipes, consulta de usuários e tela de pendências).
- v0.5 fechou os furos 6 a 20 da revisão (aprovação, reserva do admin, prazo de aprovação, alteração e conflito, edição de recurso e de configurações, reativação, participantes, notificações, convite, transferência, veículo, auditoria e perfil).
- v0.6 fecha as pendências de regra de negócio (aprovação sem gerente, reservas na mudança de equipe, senha, veículo, bloqueio, fuso horário e privacidade). Restam apenas pendências de arquitetura.

## 1. Atores e permissões

| Ator | Resumo |
|---|---|
| Administrador | Gerencia o sistema como um todo: usuários, equipes, recursos, reservas (inclusive criando reservas para si e para qualquer usuário), configurações, auditoria e anonimização de usuários. Aprova as reservas de quem não tem gerente. |
| Gerente | Gerencia as próprias equipes (até 3): cria equipes, adiciona colaboradores sem equipe, reserva em nome dos colaboradores, altera reservas, aprova reservas e vê quem reservou o quê nas equipes dele. |
| Colaborador | Gerencia as próprias reservas e consulta a disponibilidade dos recursos (só "ocupado", sem o nome de quem reservou). |

Hierarquia com promoção e rebaixamento de usuários (administrador, gerente, colaborador). Não há autocadastro: o acesso é por convite. Há um único administrador, criado por seed na instalação: ninguém é promovido a esse nível, e a conta dele não pode ser rebaixada, bloqueada nem anonimizada.

## 2. Casos de uso

Os IDs são estáveis: casos de uso novos recebem o próximo número livre, mesmo quando agrupados em outra seção.

### Acesso e usuários
- **UC01** Autenticar no sistema (todos). No primeiro acesso do admin criado por seed, a troca de senha é obrigatória.
- **UC02** Convidar usuário por e-mail. O admin convida gerente ou colaborador e define o nível. O gerente convida colaborador, que entra na equipe dele.
- **UC31** Reenviar ou cancelar convite pendente (admin e quem convidou).
- **UC03** Criar senha pelo link do convite.
- **UC24** Recuperar senha por "Esqueci minha senha" (todos).
- **UC33** Editar o próprio perfil: nome e senha, informando a senha atual (todos).
- **UC04** Promover e rebaixar usuário (admin). O último gerente de uma equipe só é rebaixado depois que o admin indica outro gerente ou transfere os colaboradores.
- **UC05** Bloquear e desbloquear usuário (admin). O bloqueio impede novas reservas.
- **UC34** Anonimizar usuário que saiu da empresa (admin).
- **UC27** Consultar usuários. O admin vê todos, com filtro por equipe e busca por nome. O gerente vê os membros das próprias equipes e os colaboradores sem equipe.

### Equipes
- **UC25** Criar e editar equipe. O admin cria e edita qualquer equipe e define os gerentes. O gerente cria a própria equipe (até 3) e vira gerente dela. Na tela do gerente, as equipes aparecem em cartões e cada uma abre o próprio detalhe (colaboradores, gerentes e nome).
- **UC26** Passar equipe ou integrar outro gerente (gerente). O gerente que recebe aceita ou recusa.
- **UC28** Adicionar à equipe um colaborador sem equipe (gerente nas próprias equipes, admin em qualquer equipe).
- **UC06** Remover usuário de uma equipe (admin). O último gerente de uma equipe só é removido depois que o admin indica outro gerente ou transfere os colaboradores.
- **UC07** Mover colaborador de equipe. O admin move direto. O gerente de origem ou de destino solicita a transferência.
- **UC08** Aceitar ou recusar transferência de equipe (gerente da outra ponta).
- **UC32** Cancelar solicitação de transferência pendente (quem solicitou).
- **UC09** Confirmar leitura da mudança de equipe (colaborador, pelo popup).

### Recursos
- **UC10** Cadastrar e editar recurso por categoria (admin). A edição que invalida reservas futuras mostra a lista afetada para confirmação.
- **UC11** Inativar recurso, com conferência das reservas afetadas (admin).
- **UC30** Reativar recurso inativo (admin), avisando os donos das reservas canceladas na inativação.
- **UC12** Configurar funcionamento da empresa, antecedência máxima e limites de reservas ativas (admin). A mudança do horário de funcionamento mostra as reservas que ficam fora para confirmação.
- **UC13** Consultar recursos: lista com filtro por categoria e agenda em calendário por recurso (todos). *Mapa do espaço pronto para sala e estação (ADR 0016, 0018 e 0019, RF86):* em "Nova reserva", com data e horário escolhidos, mostra o que está ocupado e reserva ali mesmo. *Equipamentos e veículos (RF88, RF89):* lista na nova reserva e, escolhido o período, o que está livre.

### Reservas
- **UC14** Criar reserva. Colaborador, gerente e admin criam a própria. O gerente também cria em nome de colaborador das próprias equipes, e o admin em nome de qualquer usuário.
- **UC15** Adicionar e remover participantes em sala coletiva, na criação ou até 1 hora antes do início.
- **UC16** Aprovar ou recusar reserva de sala com capacidade maior que 1 ou de veículo (gerente da equipe do solicitante; admin em todas e nas de quem não tem gerente).
- **UC17** Alterar reserva até 1 hora antes do início. O colaborador altera as próprias reservas que não exigem aprovação. O gerente altera as das equipes dele, e o admin qualquer uma. Pela tela, a alteração muda só o período; para trocar de recurso ou de unidades, cancela-se e reserva-se de novo.
- **UC18** Cancelar reserva. O dono cancela até o início. Gerente (nas equipes dele) e admin cancelam a qualquer momento.
- **UC19** Sair de uma reserva coletiva, com no mínimo 1 hora de antecedência.
- **UC20** Consultar minhas reservas, incluindo as participações.
- **UC21** Consultar as reservas da equipe, com o nome de quem reservou (gerente e admin).

### Pendências, notificações e auditoria
- **UC29** Consultar pendências: tela única com reservas para aprovar, transferências de colaborador e passagens ou integrações de equipe, com aceitar e recusar (gerente nas próprias equipes, admin em todas, incluindo as marcadas "sem gerente").
- **UC22** Visualizar notificações no sininho e na timeline, marcando como lidas uma a uma ou todas de uma vez (todos).
- **UC23** Consultar o log de auditoria, com filtro por tipo e por área (admin).

## 3. Regras de negócio

### 3.1 Acesso
- Não existe autocadastro. O usuário recebe um e-mail com link para criar a senha.
- Só o admin convida gerentes. Admin e gerente convidam colaboradores.
- **Administrador (um só):** criado por seed na primeira subida do sistema, com e-mail e senha vindos de variáveis de ambiente (`.env`). A troca de senha é obrigatória no primeiro acesso.
- **Convite:** o link vale **7 dias** e é de uso único. O admin e quem convidou podem reenviar (o link anterior deixa de valer) ou cancelar o convite antes do aceite. O link vencido mostra uma mensagem pedindo um novo convite. Um e-mail já cadastrado não pode ser convidado: o sistema avisa "este e-mail já está cadastrado".
- **Recuperação de senha:** o usuário informa o e-mail em "Esqueci minha senha" e recebe um link de uso único, válido por 1 hora. A tela mostra sempre a mesma mensagem ("se o e-mail existir, você receberá um link"), para não revelar quais e-mails estão cadastrados.
- **Regras de senha:** no mínimo 8 caracteres, com pelo menos uma letra e um número. A senha nova não pode ser igual à atual.
- **Perfil:** cada usuário altera o próprio nome e a própria senha (informando a senha atual). E-mail e nível só o admin altera.

### 3.2 Equipes
- Cada colaborador pertence a **no máximo uma** equipe. Pode existir colaborador sem equipe (convidado pelo admin sem equipe ou removido de uma).
- Uma equipe pode ter um ou mais gerentes. Um gerente pode gerenciar **até 3 equipes**.
- **Equipe sempre com gerente:** o último gerente de uma equipe não pode ser rebaixado nem removido sem que o admin indique outro gerente ou transfira os colaboradores.
- O admin cria e edita equipes livremente, cria equipe para um gerente e define quem gerencia cada uma. O admin não tem limite ao vincular gerentes.
- O gerente pode criar equipes e vira gerente de cada uma que criar.
- O limite de 3 equipes vale para criar, receber uma equipe passada e ser integrado como gerente. O envio para um gerente que já está no limite é bloqueado com o aviso "este gerente já atingiu o limite de equipes".
- **Passar ou integrar:** o gerente escolhe entre passar a equipe (ele sai e o novo gerente assume) ou integrar outro gerente (os dois gerenciam juntos). O gerente que recebe é notificado e aceita ou recusa. Se recusar, nada muda.
- O colaborador convidado por um gerente entra automaticamente na equipe dele.
- O gerente só adiciona diretamente colaboradores **sem equipe**. Para trazer alguém de outra equipe, usa a solicitação de transferência.
- **Transferência de colaborador:** pode ser iniciada pelo gerente da equipe de origem ou da equipe de destino. O pedido conta como o aceite da equipe de quem pediu, e falta o aceite de um gerente da outra equipe. O admin move direto, sem aceite.
- Para pedir uma transferência, o gerente vê os colaboradores de outras equipes só com nome e equipe atual, sem e-mail.
- Quem solicitou pode cancelar a transferência enquanto ela estiver pendente.
- Só existe uma solicitação de transferência pendente por colaborador. Uma segunda é bloqueada com o aviso "já existe uma transferência pendente para este colaborador".
- O colaborador confirma a leitura da mudança de equipe num popup. Os gerentes envolvidos e os membros da equipe de destino também são avisados.
- **Reservas na mudança de equipe:** quando um colaborador é transferido ou removido, ou um gerente é rebaixado, todas as reservas continuam valendo. As pendentes passam para a fila de aprovação da nova equipe, ou do admin se a pessoa ficar sem equipe. As confirmadas seguem confirmadas, inclusive as aprovadas por um gerente que foi rebaixado. Os envolvidos são avisados.

### 3.3 Consulta de usuários
- Admin: vê todos os usuários, com filtro por equipe e busca por nome (o gerente também busca por nome no que pode ver), e pode vincular qualquer pessoa a qualquer equipe.
- Gerente: vê os membros das próprias equipes e a lista de colaboradores sem equipe.
- Colaborador: não tem tela de usuários. Só busca participantes, dentro da própria equipe (seção 3.7).
- O e-mail aparece mascarado conforme a seção 3.13.

### 3.4 Recursos
- Categorias: **sala**, **estação de trabalho**, **veículo** (entidades individuais) e **equipamento** (agrupado por quantidade de unidades).
- Campos comuns: nome, descrição e status. Sala: localização e capacidade. Estação: localização. Veículo: placa, modelo e número de lugares (informativo, já que a reserva de veículo não tem participantes). Equipamento: quantidade de unidades.
- Existe um único status: ativo ou inativo (padrão ativo). Nada é excluído de verdade. O recurso inativo fica preservado no banco, indisponível para agendamento e visualização.
- Antes de inativar um recurso com reservas, o admin é avisado e confirma, e o sistema sempre reconfere a lista de reservas afetadas na hora de executar.
- Ao inativar: as reservas futuras são canceladas, e a que está em andamento segue até o horário de término. Todos os envolvidos são avisados.
- **Reativação:** o admin reativa o recurso, que volta a aceitar reservas a partir daquele momento. O sistema não recria reservas: avisa os donos das reservas canceladas na inativação (as que ainda seriam futuras) de que o recurso voltou, e cada um decide se reserva de novo.
- **Edição com reservas futuras:** se a edição deixa reservas futuras inválidas (capacidade abaixo do número de pessoas, contando o dono, quantidade de equipamento abaixo do reservado, troca do modo de reserva), o sistema mostra a lista afetada e o admin confirma (as reservas são canceladas e os envolvidos avisados) ou desiste. Edições que não afetam reservas, como nome, descrição ou localização, seguem sem aviso.
- O histórico guarda o nome do recurso e os detalhes importantes, sem afetar reservas passadas.
- O equipamento é reservado por horário ou por dia, conforme definido no cadastro. Padrão: por horário, com limite de 8 horas.
- **ADR 0016, RF86 a RF89 (tipo de espaço e soma de lugares prontos no back-end, BE-31; mapas de sala, estação e mesa prontos nas telas; lista de equipamentos e de veículos também):** o recurso passa a ter um tipo de espaço (individual, mesa compartilhada, sala de reunião) que define o mapa mostrado. Na **mesa compartilhada** o recurso tem um total de lugares, e várias reservas ocupam um lugar cada, no mesmo período, até o total (soma como no equipamento, sem aprovação). Não há assento nomeado: o mapa mostra os lugares ocupados e quem reservou, e o lugar não é escolhido. Na **sala de reunião** os slots ocupados são o dono mais os participantes ativos. Equipamentos aparecem numa caixa com lista, e veículos numa lista que abre as datas. A "estação compartilhada" citada em 3.6 passa a ser a mesa compartilhada, e só vale depois dessa mudança.

### 3.5 Reservas
- Modelo de reserva por categoria:

| Categoria | Modelo | Limite |
|---|---|---|
| Sala | intervalo de horário | máximo de 3 horas |
| Estação de trabalho | intervalo de horário | máximo de 8 horas |
| Veículo | por dia | 1 ou mais dias |
| Equipamento | horário ou dia (definido no cadastro) | padrão: por horário, 8 horas |

- **Reserva por dia** começa no mínimo no dia seguinte: o dia de hoje já começou, e ela não poderia ser alterada nem cancelada.
- **Fuso horário:** o sistema usa o horário de Brasília (`America/Sao_Paulo`) para funcionamento, reservas, prazos e exibição. No banco, as datas ficam em UTC.
- As reservas só são aceitas dentro dos dias e horários de funcionamento cadastrados pelo admin.
- **Veículo:** a reserva começa e termina em dias de funcionamento, mas pode atravessar dias em que a empresa está fechada, como uso contínuo (por exemplo, de sexta a segunda). O horário de funcionamento não se aplica.
- Antecedência máxima por categoria (padrão, ajustável pelo admin): sala 30 dias, estação 14 dias, equipamento 30 dias, veículo 90 dias.
- Limite de reservas ativas por usuário (futuras ou em andamento), por categoria (padrão, ajustável pelo admin): sala 5, estação 3, equipamento 5, veículo 1. Vale para colaboradores e gerentes. O admin não tem limite.
- **Mudança de configurações:** ao mudar o horário de funcionamento, o sistema mostra as reservas futuras que ficam fora do novo horário, e o admin confirma o cancelamento (com aviso aos envolvidos) ou desiste. Mudanças de antecedência e de limite de reservas ativas valem só para reservas novas.
- **Sem conflito de pessoa:** uma pessoa não pode ter, no mesmo horário, duas reservas entre sala, estação e veículo, seja como dona ou como participante. Equipamento fica fora dessa regra, e o limite dele é só a quantidade de unidades. A regra vale para criar e para alterar reservas, e para incluir participantes.
- **Sem duplicidade:** duas pessoas não conseguem reservar o mesmo recurso individual no mesmo horário, e a repetição de um mesmo pedido (clique duplo, nova tentativa) não cria reserva duplicada. Essa garantia vem da tabela de controle de status da reserva (seção 4.1).
- **Reserva pendente bloqueia o horário:** assim que o pedido de uma reserva que depende de aprovação é feito, o horário fica bloqueado para os outros. Se a reserva for recusada ou cancelada, o horário é liberado.

### 3.6 Aprovação e pendências
- Precisam de aprovação: **sala com capacidade maior que 1** (mesmo que a pessoa vá sozinha) e **veículo**.
- Sala de capacidade 1, equipamento e estação compartilhada não precisam de aprovação: basta estar disponível.
- Qualquer gerente da equipe do solicitante pode aprovar. Se o solicitante for gerente ou admin, a reserva é aprovada automaticamente.
- **Sem gerente:** as reservas de colaborador sem equipe são aprovadas pelo admin e aparecem nas pendências dele marcadas como "sem gerente".
- **Prazo de aprovação:** se a reserva não for aprovada até **1 hora antes do início**, ela é cancelada automaticamente, o horário é liberado e quem pediu é avisado com o motivo "não aprovada a tempo".
- Um pedido que depende de aprovação não é aceito, nem alterado, para começar em menos de 1 hora: ele já nasceria fora do prazo.
- **Tela de pendências:** reúne reservas para aprovar, transferências de colaborador e passagens ou integrações de equipe, com filtro por tipo e botões aceitar e recusar. O gerente vê as pendências das próprias equipes. O admin vê as de todas. As reservas pendentes têm filtros por equipe, categoria, recurso e período (RF90), e cada lista é paginada (RNF35).
- A recusa aceita um motivo opcional, que vai na notificação para quem pediu.

### 3.7 Participantes de sala coletiva
- Quem reserva escolhe os participantes. Eles ficam vinculados à reserva e recebem as notificações.
- O colaborador escolhe participantes só da própria equipe. O gerente pode incluir pessoas de qualquer uma das equipes dele. O admin pode incluir qualquer usuário.
- A busca mostra apenas nome e equipe.
- A capacidade da sala conta o dono: numa sala para 4 entram o dono e mais 3 participantes. Sala de capacidade 1 não tem participantes.
- O dono adiciona e remove participantes até 1 hora antes do início, respeitando a capacidade, o conflito de pessoa e a regra de equipe. Quem é incluído ou removido é avisado. Mudança de participantes não exige nova aprovação.
- O participante vê a reunião em "minhas reservas", identificada como participação.

### 3.8 Alteração e cancelamento
- **Alteração** (data, horário, recurso, participantes) só até **1 hora antes do início**, para qualquer pessoa.
- O colaborador altera só as próprias reservas que **não** exigem aprovação. Reservas que exigem aprovação só são alteradas pelo gerente (nas equipes dele) ou pelo admin, e continuam aprovadas depois da alteração.
- Toda alteração passa pelas mesmas validações da criação: funcionamento, conflito de pessoa (de todos os envolvidos) e disponibilidade do recurso.
- **Cancelamento:** o dono cancela até o início. Gerente (nas equipes dele) e admin cancelam a qualquer momento, inclusive com a reserva em andamento.
- O participante de reserva coletiva só sai com no mínimo 1 hora de antecedência.
- Alteração ou cancelamento feito por outra pessoa gera notificação ao dono e aos participantes.
- Não há controle de retirada, devolução ou check-in.

### 3.9 Bloqueio e anonimização de usuário
- O bloqueio impede novas reservas, mas não o acesso de consulta ao sistema.
- A API verifica o bloqueio a cada ação de reserva (criar, alterar, entrar como participante), então o usuário é barrado na hora, mesmo com a sessão já aberta. A tela mostra um aviso de conta bloqueada para reservas.
- As reservas futuras do usuário são canceladas, e as participações dele em reservas de outras pessoas são removidas.
- A reserva em andamento segue até o horário de término. Uma sala coletiva organizada por ele é cancelada para todos.
- Os envolvidos são avisados.
- **Anonimização:** o admin anonimiza um usuário que saiu da empresa. Nome e e-mail são trocados por um identificador ("usuário removido"), a conta fica bloqueada de forma definitiva, e o histórico de reservas e a auditoria continuam íntegros; nome e e-mail também saem dos textos de motivo digitados por qualquer pessoa. As reservas futuras seguem a regra do bloqueio, e os convites que a pessoa enviou e ninguém aceitou são cancelados. A anonimização não pode ser desfeita.

### 3.10 Visibilidade
- Colaborador: vê a disponibilidade, "minhas reservas" (com as participações) e o filtro por tipo. Nas reservas dos outros, só aparece "ocupado".
- Gerente: vê o nome de quem reservou nas reservas das próprias equipes. Nas de outras equipes, vê só "ocupado". Nas telas do gerente com mais de uma equipe, há filtro por equipe.
- Admin: vê tudo.
- Telas de consulta: lista de recursos com filtro por categoria e, dentro de cada recurso, agenda em calendário.

### 3.11 Notificações
- Funcionam só dentro do sistema: sininho e popup, sem e-mail (o e-mail fica para o convite de acesso e para a recuperação de senha).
- Eventos que geram notificação:
  - Equipes: mudança de equipe; pedido e resultado de transferência de colaborador; pedido e resultado de passagem ou integração de equipe; reservas pendentes que mudaram de fila de aprovação.
  - Recursos: inativação de recurso (para os envolvidos nas reservas canceladas); reativação de recurso (para os donos das reservas canceladas na inativação); edição que cancelou reservas.
  - Reservas: pedido de aprovação (para os gerentes ou para o admin); resultado da aprovação (aprovada ou recusada, com motivo); cancelamento automático por falta de aprovação; alteração ou cancelamento feito por outra pessoa; inclusão ou remoção como participante; cancelamentos por mudança no horário de funcionamento.
  - Usuários: bloqueio e anonimização (para os envolvidos nas reservas canceladas).
- O aviso mostra um resumo de até 5 itens. A lista completa fica numa timeline organizada por data.
- **Leitura:** a notificação fica lida quando o usuário clica nela. Há o botão "marcar todas como lidas", e o sininho mostra o contador de não lidas. O popup de mudança de equipe exige confirmação explícita.
- A notificação pertence ao usuário (uma cópia por destinatário). A equipe, quando houver, vai no `payload`.

### 3.12 Auditoria
- Log visível só para o admin, com filtro por **tipo** e por **área** (usuários, equipes, recursos, reservas, configurações).
- Tipos de registro:

| Tipo | O que registra |
|---|---|
| Ação de usuário | Mudanças feitas por uma pessoa (lista abaixo) |
| Recusa por regra | Tentativas barradas por regra de negócio ou falta de permissão, com a regra que recusou |
| Ação automática | Mudanças feitas pelo sistema sem ninguém clicar (cancelamento por falta de aprovação, cancelamentos por inativação, bloqueio, edição de recurso ou mudança de funcionamento) |
| Erro técnico | Falhas da API, do banco ou do envio de e-mail |

- Ações de usuário registradas:
  - Usuários: convite (enviar, reenviar, cancelar), promoção, rebaixamento, bloqueio, desbloqueio, anonimização e troca de senha (sem guardar a senha).
  - Equipes: criar, editar, passar, integrar gerente, adicionar ou remover colaborador e transferência (pedido, aceite, recusa, cancelamento).
  - Recursos: cadastrar, editar, inativar e reativar.
  - Reservas: criar, alterar, aprovar, recusar, cancelar e mudanças de participantes.
  - Configurações: horário de funcionamento, antecedência e limites.
- Cada registro guarda quem fez (quando houver), quando, a ação e o que mudou (valor anterior e novo). Consultas e logins não são registrados.

### 3.13 Privacidade (LGPD)
- O sistema coleta só nome e e-mail dos usuários.
- **E-mail mascarado:** aparece parcialmente oculto com asteriscos (por exemplo, `jo***@empresa.com`) para todos, exceto para o próprio usuário e para o admin.
- **Logs:** nos registros de auditoria e nas mensagens de erro técnico, o e-mail fica mascarado inclusive para o admin.
- **Nada de segredo em registro:** senha, token, cookie e link de convite ou de redefinição de senha nunca vão para log, auditoria ou log do proxy. A URL que carrega um token é gravada com `:token` no lugar dele.
- **Só o previsto é registrado:** log e auditoria guardam o que esta documentação pede. Registrar ou expor um dado novo exige decisão e registro antes do código.
- O nome aparece completo, controlado pelas regras de visibilidade (seção 3.10).
- Os dados ficam guardados enquanto a pessoa for usuária. Quem sai da empresa é anonimizado pelo admin (seção 3.9).

## 4. Modelagem do banco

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
    string email
    string password_hash
    string role
    boolean is_blocked
    boolean must_change_password
    timestamp anonymized_at
    uuid team_id FK "nulo = sem equipe" }
  TEAMS { uuid id PK
    string name
    uuid created_by FK
    timestamp created_at }
  TEAM_MANAGERS { uuid team_id FK
    uuid user_id FK }
  TEAM_MANAGER_REQUESTS { uuid id PK
    uuid team_id FK
    uuid from_manager_id FK
    uuid to_manager_id FK
    string type "passar ou integrar"
    string status
    string reason
    timestamp created_at
    timestamp decided_at }
  INVITATIONS { uuid id PK
    string email
    string role
    uuid team_id FK
    uuid invited_by FK
    string token_hash
    timestamp expires_at
    timestamp accepted_at
    timestamp canceled_at }
  PASSWORD_RESETS { uuid id PK
    uuid user_id FK
    string token_hash
    timestamp expires_at
    timestamp used_at }
  TEAM_TRANSFERS { uuid id PK
    uuid user_id FK
    uuid from_team_id FK
    uuid to_team_id FK
    uuid requested_by FK
    string status
    uuid from_manager_id FK
    uuid to_manager_id FK
    string reason
    timestamp created_at
    timestamp decided_at }
  RESOURCES { uuid id PK
    string name
    string description
    string category
    boolean is_active
    string location
    int capacity "sala: pessoas; veiculo: lugares"
    string plate
    string model
    int quantity
    string booking_mode
    int max_hours }
  RESERVATIONS { uuid id PK
    uuid resource_id FK
    uuid owner_id FK
    uuid created_by FK
    uuid approved_by FK
    timestamp start_at
    timestamp end_at
    int quantity }
  RESERVATION_PARTICIPANTS { uuid reservation_id FK
    uuid user_id FK
    timestamp added_at
    timestamp left_at }
  RESERVATION_STATUS_CONTROL { uuid id PK
    uuid reservation_id FK
    uuid resource_id FK
    timestamp period_start
    timestamp period_end
    string status
    string status_reason
    boolean occupies_slot
    string command_id
    int version
    timestamp updated_at }
  RESERVATION_AGENDA_VIEW { uuid reservation_id PK
    uuid resource_id
    string resource_name
    string category
    timestamp start_at
    timestamp end_at
    string status
    uuid owner_id
    string owner_name
    uuid team_id
    json participant_ids }
  NOTIFICATIONS { uuid id PK
    uuid user_id FK
    string type
    string message
    json payload
    timestamp read_at
    timestamp created_at }
  AUDIT_LOGS { uuid id PK
    string type "acao, recusa, automatica, erro"
    string area
    uuid actor_id FK "nulo em acao automatica"
    string action
    string entity
    uuid entity_id
    json details
    timestamp created_at }
  BUSINESS_HOURS { int weekday PK
    time opens_at
    time closes_at }
  CATEGORY_RULES { string category PK
    int max_advance_days
    int max_active_reservations }
```

Decisões de modelagem:
- Tabela única de recursos para as quatro categorias, com campos específicos que ficam vazios nas categorias que não os usam. O campo `capacity` serve à sala (pessoas) e ao veículo (lugares).
- Inativação em vez de exclusão: o recurso passa a `is_active = false`, e a reativação volta para `true`.
- `USERS.team_id` é opcional: nulo significa colaborador sem equipe. O vínculo de gerente fica em `TEAM_MANAGERS`, que permite várias equipes por gerente (limite de 3 validado pela regra de negócio, com exceção para o admin).
- `USERS.must_change_password` força a troca de senha no primeiro acesso do admin criado por seed.
- `USERS.anonymized_at` marca o usuário anonimizado. Nome e e-mail são substituídos no próprio registro, e as chaves estrangeiras continuam apontando para ele.
- `INVITATIONS` e `PASSWORD_RESETS` guardam só o hash do token. O convite tem `canceled_at`, e o reenvio gera um novo registro e cancela o anterior.
- `TEAM_TRANSFERS.requested_by` indica quem iniciou. O pedido conta como o aceite da equipe de quem pediu.
- `TEAM_MANAGER_REQUESTS` guarda os pedidos de passar equipe ou integrar gerente, com status e motivo da recusa.
- `RESERVATION_STATUS_CONTROL.status_reason` guarda o motivo da recusa ou do cancelamento (por exemplo, "não aprovada a tempo", "recurso inativado").
- `RESERVATION_PARTICIPANTS.added_at` e `left_at` registram a entrada e a saída de cada participante.
- `AUDIT_LOGS.type` separa ação de usuário, recusa por regra, ação automática e erro técnico. `actor_id` é nulo quando não há pessoa por trás. Os `details` guardam e-mails mascarados.
- A notificação fica só com `user_id`. A equipe vai dentro do `payload`.
- `BUSINESS_HOURS` e `CATEGORY_RULES` guardam as configurações que o admin ajusta. Todas as datas são gravadas em UTC.
- O status da reserva vive só em `RESERVATION_STATUS_CONTROL`. A tabela `RESERVATIONS` guarda os dados da reserva, sem o campo de status, para não haver duas fontes de verdade.

### 4.1 Padrão CQRS

As operações de reserva separam **comando** (escrita) de **consulta** (leitura), no mesmo banco Postgres, sem infraestrutura extra.

**Lado do comando (escrita).** Criar, alterar, aprovar, recusar e cancelar reserva passam por comandos que validam as regras e gravam em `RESERVATIONS`, `RESERVATION_PARTICIPANTS` e `RESERVATION_STATUS_CONTROL`.

**Lado da consulta (leitura).** A agenda em calendário, a lista de recursos, "minhas reservas" e as reservas da equipe leem de `RESERVATION_AGENDA_VIEW`, uma tabela desnormalizada (já traz nome do recurso, nome do dono e equipe) e somente leitura. Quem escreve nela é o lado do comando: no MVP, a atualização acontece na mesma transação do comando, então a leitura nunca fica defasada. A regra de visibilidade (o colaborador vê só "ocupado") é aplicada na resposta da API, de acordo com o perfil de quem consulta.

**Tabela de controle de status da reserva (`RESERVATION_STATUS_CONTROL`).** É a única fonte de verdade do estado da reserva e da ocupação do horário, e existe para evitar duplicidade.

| Campo | Função |
|---|---|
| `reservation_id` (único) | Liga ao registro da reserva, uma linha de controle por reserva |
| `resource_id`, `period_start`, `period_end` | Recurso e período ocupado, para checar sobreposição |
| `status` | Estado atual: pendente, confirmada, cancelada ou recusada |
| `status_reason` | Motivo da recusa ou do cancelamento, quando houver |
| `occupies_slot` | Indica se o status atual bloqueia o horário do recurso. Verdadeiro para pendente e confirmada, falso para cancelada e recusada |
| `command_id` (único) | Chave do comando enviada pelo front-end: a repetição do mesmo pedido devolve o resultado da primeira vez |
| `version` | Controle otimista: duas alterações simultâneas na mesma reserva, a segunda é recusada |
| `updated_at` | Data da última mudança de estado |

Transições de status: pendente pode virar confirmada, recusada ou cancelada (inclusive automaticamente, a 1 hora do início, por falta de aprovação). Confirmada pode virar cancelada. "Em andamento" e "concluída" não são estados gravados: derivam do horário.

Situações que a tabela cobre:
- **Duas pessoas, mesmo recurso e horário:** só uma reserva ocupa o horário, e a outra recebe "horário não está mais disponível". Vale para sala, estação, veículo e equipamento reservado por unidade individual.
- **Clique duplo ou nova tentativa de rede:** o `command_id` repetido não cria uma segunda reserva.
- **Duas alterações ao mesmo tempo na mesma reserva:** o `version` impede que uma sobrescreva a outra.
- **Equipamento por quantidade:** a checagem soma as unidades reservadas no período e só grava se ainda houver unidades, dentro da mesma transação.

## 5. Fora do MVP
- Notificações por e-mail (o e-mail é usado só no convite e na recuperação de senha).
- Integração com calendários externos.
- Aplicativo mobile nativo (o sistema web é responsivo).
- Controle de retirada, devolução e check-in.
- Relatórios de uso e dashboards.
- Pagamento ou cobrança pelo uso.
- Recriação automática de reservas ao reativar um recurso.
- Exportação dos dados pessoais pelo próprio usuário.
- Fuso horário configurável.

## 6. Pendências

Não há pendências de regra de negócio. Restam as da **fase de arquitetura**:
- Mecanismo exato de garantia contra reservas simultâneas e contra conflito de pessoa (restrição de exclusão no banco, trava de transação), a partir da tabela de controle já modelada.
- Rotina que cancela as reservas pendentes a 1 hora do início (agendador).
- Idempotência das demais operações de escrita (aprovar, convidar, solicitar transferência, passar equipe). Para reserva, o `command_id` já cobre.
- Estados como enums do Postgres ou tabelas de domínio (status de reserva, de transferência e de pedidos de equipe, papel, categoria, modo de reserva, tipo de notificação, tipo de log).
- Sincronização do lado de leitura: transação única no MVP, ou eventos e fila no futuro.
- Separação entre o log de auditoria (erro técnico visível ao admin) e o log técnico da aplicação.
- Servidor de e-mail de teste no Docker.
