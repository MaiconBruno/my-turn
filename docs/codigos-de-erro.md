# Falqon: catálogo de erros (v1.0)

**Fonte única** dos códigos de erro, status HTTP e mensagens em português. A API espelha este arquivo em `api/src/common/errors/`, e o front em `web/src/lib/errors.ts`. Mudança de mensagem começa aqui.

Formato da resposta, sempre:

```json
{ "code": "SLOT_UNAVAILABLE", "message": "Este horário não está mais disponível.", "details": { } }
```

- `code` é **estável**: nunca muda depois de publicado, porque o front depende dele.
- `message` é o texto que o usuário lê (RNF16).
- `details` é opcional e serve para o front destacar o campo ou listar itens afetados.

## 1. Acesso e sessão

| `code` | HTTP | Mensagem | Origem |
|---|---|---|---|
| `INVALID_CREDENTIALS` | 401 | E-mail ou senha incorretos. | RF01 |
| `NOT_AUTHENTICATED` | 401 | Sua sessão expirou. Entre novamente. | RNF02 |
| `SESSION_REVOKED` | 401 | Sua senha foi alterada. Entre novamente. | arquitetura 6.2 |
| `USER_ANONYMIZED` | 401 | Esta conta não está mais ativa. | RF81 |
| `PASSWORD_CHANGE_REQUIRED` | 403 | Defina uma nova senha para continuar. | RF47 |
| `FORBIDDEN_ROLE` | 403 | Você não tem permissão para esta ação. | RNF02 |
| `FORBIDDEN_SCOPE` | 403 | Esta ação só pode ser feita por um gerente da equipe envolvida. | RNF02 |
| `USER_BLOCKED` | 403 | Sua conta está bloqueada para novas reservas. | RF80 |
| `RATE_LIMITED` | 429 | Muitas tentativas. Tente novamente em alguns minutos. | arquitetura 6.1 |

## 2. Senha, convite e recuperação

| `code` | HTTP | Mensagem | Origem |
|---|---|---|---|
| `WEAK_PASSWORD` | 422 | A senha precisa ter no mínimo 8 caracteres, com pelo menos uma letra e um número. | RF78 |
| `PASSWORD_SAME_AS_CURRENT` | 422 | A nova senha não pode ser igual à atual. | RF78 |
| `CURRENT_PASSWORD_INVALID` | 422 | A senha atual está incorreta. | RNF26 |
| `EMAIL_ALREADY_REGISTERED` | 422 | Este e-mail já está cadastrado. | RF65 |
| `INVITATION_ALREADY_ACTIVE` | 422 | Já existe um convite ativo para este e-mail. | arquitetura 5.3 |
| `INVITATION_EXPIRED` | 422 | Este convite expirou. Peça um novo convite. | RF63 |
| `INVITATION_INVALID` | 404 | Convite não encontrado ou já utilizado. | RF63 |
| `INVITATION_ALREADY_DECIDED` | 409 | Este convite já foi aceito ou cancelado. | RF64 |
| `RESET_TOKEN_INVALID` | 404 | Este link não é válido. Peça um novo. | RF48 |
| `RESET_TOKEN_EXPIRED` | 422 | Este link expirou. Peça um novo. | RF48 |
| `MANAGER_INVITE_FORBIDDEN` | 403 | Somente o administrador pode convidar gerentes. | RF05 |

"Esqueci minha senha" **não** devolve erro quando o e-mail não existe: a resposta é sempre a mesma, para não revelar quais e-mails estão cadastrados (RF49).

## 3. Usuários

| `code` | HTTP | Mensagem | Origem |
|---|---|---|---|
| `USER_NOT_FOUND` | 404 | Usuário não encontrado. | — |
| `LAST_TEAM_MANAGER` | 422 | Esta equipe ficaria sem gerente. Indique outro gerente ou transfira os colaboradores antes. | RF79 |
| `CANNOT_ACT_ON_SELF` | 422 | Você não pode fazer isso na sua própria conta. | RF07, RF08 |
| `ADMIN_PROTECTED` | 422 | A conta do administrador não pode ser rebaixada, bloqueada nem anonimizada. | RF07 |
| `USER_ALREADY_ANONYMIZED` | 409 | Este usuário já foi anonimizado. | RF81 |
| `USER_ALREADY_BLOCKED` | 409 | Este usuário já está bloqueado. | RF08 |

## 4. Equipes

| `code` | HTTP | Mensagem | Origem |
|---|---|---|---|
| `TEAM_NOT_FOUND` | 404 | Equipe não encontrada. | — |
| `MANAGER_TEAM_LIMIT` | 422 | Este gerente já atingiu o limite de equipes. | RF55 |
| `USER_ALREADY_IN_TEAM` | 422 | Este colaborador já pertence a uma equipe. Use a solicitação de transferência. | RF52 |
| `TRANSFER_ALREADY_PENDING` | 422 | Já existe uma transferência pendente para este colaborador. | RF68 |
| `TRANSFER_NOT_FOUND` | 404 | Solicitação de transferência não encontrada. | — |
| `TRANSFER_ALREADY_DECIDED` | 409 | Esta solicitação já foi decidida. | arquitetura 5.3 |
| `MANAGER_REQUEST_ALREADY_PENDING` | 422 | Já existe um pedido pendente para este gerente nesta equipe. | arquitetura 5.3 |
| `MANAGER_REQUEST_NOT_FOUND` | 404 | Pedido de equipe não encontrado. | UC26 |
| `MANAGER_REQUEST_ALREADY_DECIDED` | 409 | Este pedido já foi decidido. | arquitetura 5.3 |
| `NOT_A_MANAGER` | 422 | O destinatário precisa ser um gerente. | RF56 |

## 5. Recursos e configurações

| `code` | HTTP | Mensagem | Origem |
|---|---|---|---|
| `RESOURCE_NOT_FOUND` | 404 | Recurso não encontrado. | — |
| `RESOURCE_INACTIVE` | 422 | Este recurso está inativo e não aceita reservas. | RF19 |
| `RESOURCE_ALREADY_ACTIVE` | 409 | Este recurso já está ativo. | RF70 |
| `RESOURCE_ALREADY_INACTIVE` | 409 | Este recurso já está inativo. | RF18 |
| `IMPACT_CONFIRMATION_REQUIRED` | 422 | Esta mudança cancela reservas futuras. Confirme para continuar. | RF69, RF71 |
| `INVALID_CATEGORY_FIELDS` | 422 | Os campos informados não valem para esta categoria de recurso. | RF16 |
| `INVALID_BUSINESS_HOURS` | 422 | O horário de fechamento precisa ser depois do de abertura. | RF20 |

## 6. Reservas

| `code` | HTTP | Mensagem | Origem |
|---|---|---|---|
| `RESERVATION_NOT_FOUND` | 404 | Reserva não encontrada. | — |
| `SLOT_UNAVAILABLE` | 409 | Este horário não está mais disponível. | RF29, RNF06 |
| `PERSON_CONFLICT` | 409 | Uma das pessoas já tem outra reserva neste horário. | RF26, RF33 |
| `NO_UNITS_AVAILABLE` | 409 | Não há unidades suficientes deste equipamento no período. | RF27 |
| `NO_SEATS_AVAILABLE` | 409 | Todos os lugares desta mesa já estão ocupados no período. | RF87 |
| `VERSION_CONFLICT` | 409 | Esta reserva foi alterada por outra pessoa. Recarregue e tente de novo. | RNF08 |
| `OUTSIDE_BUSINESS_HOURS` | 422 | O horário escolhido está fora do funcionamento da empresa. | RF25 |
| `ADVANCE_LIMIT_EXCEEDED` | 422 | Esta categoria só aceita reservas com até {dias} dias de antecedência. | RF25 |
| `ACTIVE_LIMIT_REACHED` | 422 | Você atingiu o limite de reservas ativas desta categoria. | RF25 |
| `MAX_DURATION_EXCEEDED` | 422 | A duração máxima para esta categoria é de {horas} horas. | RF23 |
| `CAPACITY_EXCEEDED` | 422 | A sala não comporta o dono e os participantes escolhidos. | RF32 |
| `CHANGE_DEADLINE_PASSED` | 422 | Alterações só são aceitas até 1 hora antes do início. | RF35 |
| `CANCEL_DEADLINE_PASSED` | 422 | O prazo para cancelar esta reserva já passou. | RF75 |
| `LEAVE_DEADLINE_PASSED` | 422 | Você só pode sair da reserva até 1 hora antes do início. | RF34 |
| `APPROVAL_DEADLINE_PASSED` | 422 | O prazo de aprovação desta reserva já passou. | RF73 |
| `APPROVAL_NOT_REQUIRED` | 422 | Esta reserva não precisa de aprovação. | RF28 |
| `RESERVATION_ALREADY_DECIDED` | 409 | Esta reserva já foi decidida. | arquitetura 5.3 |
| `RESERVATION_NOT_PENDING` | 422 | Esta reserva não está aguardando aprovação. | RF28 |
| `APPROVAL_REQUIRED_TO_CHANGE` | 403 | Reservas que exigem aprovação só podem ser alteradas por um gerente ou pelo administrador. | RF36 |
| `PARTICIPANT_OUT_OF_SCOPE` | 403 | Você só pode incluir participantes da sua equipe. | RF59 |
| `PARTICIPANT_NOT_ALLOWED` | 422 | Esta categoria de recurso não aceita participantes. | RF16 |
| `NOT_A_PARTICIPANT` | 422 | Você não é participante desta reserva. | RF34 |
| `PARTICIPANT_UNAVAILABLE` | 422 | Esta pessoa não pode ser incluída em reservas. | RF80, RF81 |
| `DAILY_STARTS_TOMORROW` | 422 | Reserva por dia precisa começar a partir de amanhã. | RF85 |

## 7. Técnicos

| `code` | HTTP | Mensagem | Origem |
|---|---|---|---|
| `VALIDATION_ERROR` | 422 | Verifique os campos destacados. | — |
| `INTERNAL_ERROR` | 500 | Não foi possível concluir a operação. Tente novamente. | RNF29 |

`INTERNAL_ERROR` nunca carrega detalhe técnico para o cliente. A pilha completa vai para o log da aplicação, e um resumo com e-mail mascarado vai para a auditoria, ligados pelo `request_id` (RNF29, RNF30).

## 8. Como acrescentar um código

1. Escolha um nome em inglês, `SCREAMING_SNAKE_CASE`, que diga o **motivo**, não o lugar.
2. Escolha o HTTP pela tabela da seção 4.1 da arquitetura: 409 é conflito de estado; 422 é regra de negócio.
3. Escreva a mensagem em português, na segunda pessoa, sem jargão e sem culpar o usuário.
4. Acrescente a linha na seção certa deste arquivo, com a origem (RF/RNF/UC).
5. Espelhe na API e no front, e cubra com teste citando o requisito.

## 9. Validação nos formulários (só no front)

Mensagens que o formulário mostra **antes de chamar a API**, por campo (zod, `web/src/features/*/schemas.ts`). Não têm código nem HTTP, porque a API nunca as devolve. As regras de negócio (horário ocupado, limite, permissão) continuam vindo do catálogo acima. Mensagem nova de formulário entra aqui antes de entrar no código; o teste `lib/errors.test.ts` falha se uma mensagem dos `schemas.ts` não estiver nesta tabela.

| Mensagem | Quando aparece | Origem |
|---|---|---|
| As senhas não são iguais. | Confirmação diferente da nova senha (convite, recuperação, troca de senha) | UC03, UC24, RF47 |
| Campo obrigatório. | Campo específico da categoria sem valor, no cadastro de recurso | RF16, UC10 |
| Escolha a equipe. | Convite de colaborador sem equipe | UC02 |
| Escolha o gerente. | Nova equipe sem gerente | UC25 |
| Informe a data. | Reserva sem data ou sem primeiro dia | RF23 |
| Informe a senha. | Login sem senha | UC01 |
| Informe a senha atual. | Troca de senha no perfil sem a senha atual | UC24 |
| Informe o fim. | Reserva por horário sem fim | RF23 |
| Informe o início. | Reserva por horário sem início | RF23 |
| Informe o nome. | Recurso sem nome | RF15, UC10 |
| Informe o nome da equipe. | Equipe sem nome | UC25 |
| Informe o último dia. | Reserva por dia sem último dia | RF23 |
| Informe seu nome. | Perfil ou aceite de convite sem nome | UC03 |
| Informe um e-mail válido. | E-mail com formato inválido (login, convite, recuperação) | UC01, UC02, UC24 |
| Informe um número a partir de 1. | Quantidade de unidades ou capacidade menor que 1 | RF16, RF27 |
| Informe um número a partir de 2. | Mesa compartilhada com menos de 2 lugares | RF87, UC10 |
| O fim precisa ser depois do início. | Reserva por horário com fim antes do início | RF23 |
| O último dia não pode ser antes do primeiro. | Reserva por dia com período invertido | RF23 |
| Senha longa demais: o máximo é 72 caracteres, e acentos contam mais. | Nova senha acima de 72 bytes, o limite do algoritmo de hash (a regra de força é o RF78) | RF78 |
| Use até 80 caracteres. | Nome de recurso ou de equipe longo demais | RF15, UC25 |
| Use até 120 caracteres. | Nome de pessoa longo demais | UC03 |
| Use até 500 caracteres. | Descrição de recurso longa demais | RF15 |
