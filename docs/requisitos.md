# Falqon: requisitos funcionais e não funcionais (v0.4)

Base: `docs/casos-de-uso.md` (v0.6). Cada requisito funcional referencia os casos de uso (UC) e as regras de negócio (seção 3 do documento de casos de uso) de origem.

Histórico:
- v0.2 incluiu os furos críticos da revisão (primeiro admin, recuperação de senha, gestão de equipes, consulta de usuários e tela de pendências).
- v0.3 incluiu os furos 6 a 20 da revisão e revisou os requisitos afetados.
- v0.4 fecha as pendências de regra de negócio (aprovação sem gerente, reservas na mudança de equipe, senha, veículo, sessão do bloqueado, desempenho, fuso horário e LGPD). Não há mais itens "a validar" de negócio. O que resta é da fase de arquitetura.

## 1. Requisitos funcionais

### 1.1 Acesso e usuários

| ID | Requisito | Origem |
|---|---|---|
| RF01 | O sistema autentica usuários por e-mail e senha. | UC01 |
| RF02 | Não há autocadastro. Novos usuários entram somente por convite enviado por e-mail, com link para criar a senha. | UC02, UC03, 3.1 |
| RF03 | O administrador convida gerente ou colaborador e define o nível do convidado. O convite do admin pode ou não indicar uma equipe. | UC02, 3.1, 3.2 |
| RF04 | O gerente convida colaboradores. O convidado entra automaticamente na equipe do gerente. | UC02, 3.2 |
| RF05 | Somente o administrador convida gerente. | 3.1 |
| RF06 | O usuário cria a senha pelo link recebido no convite. | UC03 |
| RF63 | O link de convite vale 7 dias e é de uso único. O link vencido mostra uma mensagem pedindo novo convite. | UC03, 3.1 |
| RF64 | O admin e quem convidou podem reenviar o convite pendente (o link anterior deixa de valer) ou cancelá-lo. | UC31, 3.1 |
| RF65 | Não é possível convidar um e-mail já cadastrado. O sistema avisa "este e-mail já está cadastrado". | UC02, 3.1 |
| RF46 | Na primeira subida do sistema, um administrador é criado por seed com e-mail e senha definidos em variáveis de ambiente. | 3.1 |
| RF47 | O usuário com troca de senha obrigatória (admin criado por seed) só acessa o sistema depois de definir uma nova senha. | UC01, 3.1 |
| RF48 | Na tela de login, "Esqueci minha senha" envia ao e-mail informado um link de uso único, válido por 1 hora, para criar nova senha. | UC24, 3.1 |
| RF49 | A resposta de "Esqueci minha senha" é sempre a mesma, exista o e-mail ou não. | UC24, 3.1 |
| RF78 | Toda senha (convite, recuperação, perfil, troca obrigatória) tem no mínimo 8 caracteres, com pelo menos uma letra e um número, e não pode ser igual à atual. A validação acontece no front-end e na API. | 3.1 |
| RF66 | O usuário altera o próprio nome e a própria senha numa tela de perfil. Para trocar a senha, informa a senha atual. E-mail e nível só o administrador altera. | UC33, 3.1 |
| RF07 | O administrador promove e rebaixa usuários entre os níveis gerente e colaborador. O sistema tem um único administrador, o do seed: ninguém é promovido a administrador, e a conta dele não pode ser rebaixada, bloqueada nem anonimizada. | UC04 |
| RF79 | O último gerente de uma equipe não pode ser rebaixado nem removido sem que o administrador indique outro gerente ou transfira os colaboradores. | UC04, UC06, 3.2 |
| RF08 | O administrador bloqueia e desbloqueia usuários. O bloqueio impede novas reservas e dispara as regras da seção 3.9 (cancelamento de reservas futuras, remoção de participações, cancelamento de sala coletiva organizada pelo bloqueado, aviso aos envolvidos). A reserva em andamento segue até o término. | UC05, 3.9 |
| RF80 | O usuário bloqueado continua acessando o sistema para consulta, vê um aviso de conta bloqueada para reservas e é barrado em qualquer ação de reserva, mesmo com a sessão já aberta. | UC05, 3.9 |
| RF81 | O administrador anonimiza um usuário que saiu da empresa (na tela, a ação se chama **Excluir**; o registro não é apagado): nome e e-mail são trocados por um identificador ("usuário removido"), a conta fica bloqueada de forma definitiva, as reservas futuras seguem a regra do bloqueio, os convites que a pessoa enviou e ninguém aceitou são cancelados, e o histórico e a auditoria continuam íntegros. O nome e o e-mail também somem dos textos de motivo digitados por qualquer pessoa (recusa, cancelamento, transferência e pedido de gerência), dos avisos e da auditoria. A ação pede confirmação e não pode ser desfeita. | UC34, 3.9, 3.13 |
| RF50 | O administrador consulta todos os usuários, com filtro por equipe e busca por nome (o gerente também busca por nome no que pode ver), e vincula qualquer usuário a qualquer equipe. | UC27, UC28, 3.3 |
| RF51 | O gerente consulta os membros das próprias equipes e a lista de colaboradores sem equipe. | UC27, 3.3 |
| RF82 | O e-mail aparece parcialmente oculto com asteriscos (por exemplo, `jo***@empresa.com`) para todos, exceto para o próprio usuário e para o administrador. | 3.13 |

### 1.2 Equipes

| ID | Requisito | Origem |
|---|---|---|
| RF14 | Cada colaborador pertence a no máximo uma equipe. Pode existir colaborador sem equipe. | 3.2 |
| RF53 | O administrador cria e edita qualquer equipe e define os gerentes de cada uma, sem limite de equipes por gerente. | UC25, 3.2 |
| RF54 | O gerente cria equipes e vira gerente de cada equipe que cria. | UC25, 3.2 |
| RF55 | Um gerente gerencia no máximo 3 equipes. O limite vale para criar, receber uma equipe passada e ser integrado. A ação que ultrapassaria o limite é bloqueada com o aviso "este gerente já atingiu o limite de equipes". O admin não está sujeito ao limite ao vincular. | 3.2 |
| RF56 | O gerente pode passar uma equipe para outro gerente (ele sai e o outro assume) ou integrar outro gerente (os dois gerenciam juntos). | UC26, 3.2 |
| RF57 | A passagem ou integração só acontece depois do aceite do gerente que recebe. Se ele recusar, com motivo opcional, nada muda. | UC26, 3.2, 3.6 |
| RF58 | Nas telas do gerente com mais de uma equipe, há filtro por equipe. | 3.10 |
| RF52 | O gerente adiciona diretamente às próprias equipes somente colaboradores sem equipe. Para trazer colaborador de outra equipe, usa a solicitação de transferência. | UC28, 3.2 |
| RF09 | O administrador remove um usuário de uma equipe. O usuário passa a ficar sem equipe. | UC06, 3.2 |
| RF10 | O administrador move um colaborador de equipe diretamente, sem aceite. | UC07, 3.2 |
| RF11 | O gerente da equipe de origem ou da equipe de destino solicita a transferência de um colaborador. Para escolher quem trazer, o gerente vê os colaboradores de outras equipes só com nome e equipe atual, sem e-mail. | UC07, 3.2 |
| RF12 | A solicitação conta como o aceite da equipe de quem pediu. A transferência é efetivada após o aceite de um gerente da outra equipe, que pode recusar com motivo opcional. | UC08, 3.2, 3.6 |
| RF67 | Quem solicitou pode cancelar a transferência enquanto ela estiver pendente. | UC32, 3.2 |
| RF68 | Só existe uma solicitação de transferência pendente por colaborador. Uma segunda é bloqueada com o aviso "já existe uma transferência pendente para este colaborador". | 3.2 |
| RF13 | Ao mudar de equipe, o colaborador confirma a leitura da mudança em um popup. Gerentes envolvidos e membros da equipe de destino recebem aviso. | UC09, 3.2, 3.11 |
| RF83 | Na transferência, remoção ou rebaixamento, todas as reservas continuam valendo. As pendentes passam para a fila de aprovação da nova equipe, ou do administrador se a pessoa ficar sem equipe. As confirmadas seguem confirmadas. Os envolvidos são avisados. | 3.2, 3.6 |

### 1.3 Recursos

| ID | Requisito | Origem |
|---|---|---|
| RF15 | O administrador cadastra e edita recursos nas categorias sala, estação de trabalho, veículo e equipamento. Campos comuns: nome, descrição e status. | UC10, 3.4 |
| RF16 | Campos específicos por categoria: sala (localização, capacidade), estação (localização), veículo (placa, modelo, número de lugares), equipamento (quantidade de unidades e modo de reserva). O número de lugares do veículo é informativo. | UC10, 3.4 |
| RF17 | No cadastro de equipamento, o administrador define se a reserva é por horário ou por dia. O padrão é por horário, com limite de 8 horas. | 3.4 |
| RF69 | Se a edição de um recurso deixa reservas futuras inválidas (capacidade abaixo do número de pessoas, contando o dono, quantidade abaixo do reservado, troca do modo de reserva), o sistema mostra as reservas afetadas e o administrador confirma (as reservas são canceladas e os envolvidos avisados) ou desiste. Edições que não afetam reservas seguem sem aviso. | UC10, 3.4 |
| RF18 | O administrador inativa recurso. Antes de confirmar, o sistema avisa das reservas afetadas e reconfere a lista na hora de executar. Reservas futuras são canceladas, a em andamento segue até o término, e todos os envolvidos são avisados. | UC11, 3.4 |
| RF19 | Recurso inativo fica preservado, indisponível para agendamento e visualização. O histórico mantém o nome do recurso sem afetar reservas passadas. | 3.4 |
| RF70 | O administrador reativa recurso inativo, que volta a aceitar reservas. O sistema não recria reservas: avisa os donos das reservas canceladas na inativação que ainda seriam futuras. | UC30, 3.4 |
| RF20 | O administrador configura dias e horários de funcionamento, antecedência máxima por categoria e limite de reservas ativas por categoria. | UC12, 3.5 |
| RF71 | Ao mudar o horário de funcionamento, o sistema mostra as reservas futuras que ficam fora do novo horário, e o administrador confirma o cancelamento (com aviso aos envolvidos) ou desiste. Mudanças de antecedência e de limite valem só para reservas novas. | UC12, 3.5 |
| RF21 | Lista de recursos com filtro por categoria. | UC13, 3.10 |
| RF22 | Agenda em calendário por recurso, mostrando horários livres e ocupados. | UC13, 3.10 |
| RF86 | **Feito (ADR 0016, 0018 e 0019): mapas da cabine, da mesa e da sala de reunião em SVG prontos (FE-18), no período escolhido e com a reserva feita no mapa; a mesa já é criada pela tela (FE-19) e, na sala de reunião, as cadeiras acompanham quem foi escolhido (FE-20).** Em "Nova reserva", escolhido o recurso, a pessoa escolhe a data e o início e o fim; então o mapa do espaço mostra, conforme o tipo, o que está ocupado nesse período: sala ou estação individual, mesa compartilhada (lugares A1 a An) e sala de reunião (slots que acompanham o número de participantes). Com mais de 8 lugares, a mesa e a sala de reunião são desenhadas na vertical. Ocupado, livre e meu aparecem com ícone e texto, não só com cor. A reserva é feita ali, por um botão com o período e um popup de confirmação, sem trocar de tela; nenhum lugar é clicável e o lugar da mesa não é marcado. | UC13, UC14, 3.4 |
| RF87 | **Feito (BE-31, FE-18 e FE-19; ADR 0016).** Mesa compartilhada é uma estação de trabalho com tipo de espaço `shared_table`, escolhido na criação. É um recurso com total de lugares (`capacity`) e modo de ocupação compartilhado: várias reservas no mesmo período, cada uma ocupando um lugar, até o total, com a soma feita como no equipamento (RF27). Mínimo de 2 lugares; acima do total, a API recusa com `NO_SEATS_AVAILABLE`. Cada pessoa ocupa um lugar por vez (RF26). Não exige aprovação. | UC10, UC14, 3.4, 3.5 |
| RF88 | **Feito (FE-21, ADR 0016).** Os equipamentos aparecem numa "caixa" (ícone genérico; o desenho passou a ser o mesmo estilo dos outros cartões na FE-25) com a lista dos itens e das unidades disponíveis; escolher um item abre o formulário de reserva. Uma reserva por item. | UC13, UC14, 3.4 |
| RF89 | **Feito (FE-22, ADR 0016).** Os veículos aparecem numa lista com ícone de carro (placa, modelo, lugares); escolher um veículo abre o preenchimento das datas. | UC13, UC14, 3.4 |

### 1.4 Reservas

| ID | Requisito | Origem |
|---|---|---|
| RF23 | O usuário cria reserva conforme o modelo da categoria: sala por intervalo (máx. 3 h), estação por intervalo (máx. 8 h), veículo por dia (1 ou mais dias), equipamento por horário ou dia conforme cadastro. | UC14, 3.5 |
| RF24 | Colaborador, gerente e administrador criam reserva para si. O gerente também cria reserva em nome de colaborador das próprias equipes, e o administrador em nome de qualquer usuário. | UC14 |
| RF25 | A criação só é aceita se: estiver dentro dos dias e horários de funcionamento; estiver dentro da antecedência máxima; o usuário não ultrapassar o limite de reservas ativas da categoria (administrador sem limite); e o recurso estiver disponível. | 3.5 |
| RF72 | A reserva de veículo começa e termina em dias de funcionamento, mas pode atravessar dias fechados como uso contínuo. O horário de funcionamento não se aplica ao veículo. | 3.5 |
| RF26 | Uma pessoa não pode ter, no mesmo horário, duas reservas entre sala, estação e veículo, como dona ou como participante. Equipamento fica fora dessa regra. A checagem vale para criar, alterar e incluir participantes. | 3.5 |
| RF27 | Para equipamento, o sistema soma as unidades já reservadas no período e aceita a reserva somente se houver unidade disponível. | 3.5, 4.1 |
| RF28 | Sala com capacidade maior que 1 (mesmo com uma pessoa só) e veículo exigem aprovação. Sala de capacidade 1, estação e equipamento são confirmados se o horário estiver livre. | 3.6 |
| RF29 | Enquanto a reserva aguarda aprovação, o horário fica bloqueado para os outros. Se for recusada ou cancelada, o horário é liberado. | 3.5 |
| RF30 | Qualquer gerente da equipe do solicitante, ou o administrador, pode aprovar ou recusar, com motivo opcional na recusa. Se o solicitante for gerente ou administrador, a reserva é aprovada automaticamente. | UC16, 3.6 |
| RF84 | As reservas de colaborador sem equipe são aprovadas pelo administrador e aparecem nas pendências dele marcadas como "sem gerente". | UC16, UC29, 3.6 |
| RF85 | Reserva por dia começa no mínimo no dia seguinte. Reserva que depende de aprovação não é aceita, nem alterada, para começar em menos de 1 hora. | UC14, UC17, 3.5, 3.6 |
| RF73 | A reserva não aprovada até 1 hora antes do início é cancelada automaticamente, com o motivo "não aprovada a tempo", e quem pediu é avisado. | 3.6 |
| RF31 | Ao criar reserva de sala coletiva, o usuário escolhe os participantes. Os participantes recebem as notificações da reserva. | UC15, 3.7 |
| RF59 | O colaborador escolhe participantes só da própria equipe. O gerente pode incluir pessoas de qualquer uma das equipes dele. O administrador pode incluir qualquer usuário. A busca de participantes mostra apenas nome e equipe. | UC15, 3.7 |
| RF32 | A reserva de sala não pode ultrapassar a capacidade: o dono ocupa um lugar, e os participantes, os demais. | 3.7 |
| RF74 | O dono adiciona e remove participantes até 1 hora antes do início, respeitando capacidade, conflito de pessoa e regra de equipe. A mudança de participantes não exige nova aprovação. | UC15, 3.7 |
| RF33 | Participante de sala coletiva fica impedido de ter outra reserva de sala, estação ou veículo no mesmo horário, a menos que saia da participação. | 3.5 |
| RF34 | Participante sai de reserva coletiva somente com no mínimo 1 hora de antecedência. | UC19, 3.8 |
| RF35 | Alterações (data, horário, recurso, participantes) só podem ser feitas até 1 hora antes do início, por qualquer pessoa, e passam pelas mesmas validações da criação. Pela tela, a alteração muda só o período; recurso e unidades ficam como na reserva, e participantes têm bloco próprio (decisão de 2026-12-10). A API não mudou. | UC17, 3.8 |
| RF36 | O colaborador altera só as próprias reservas que não exigem aprovação. Reservas que exigem aprovação só são alteradas pelo gerente (nas equipes dele) ou pelo administrador, e continuam aprovadas depois da alteração. | UC17, 3.8 |
| RF75 | O dono cancela a própria reserva até o início. Gerente (nas equipes dele) e administrador cancelam a qualquer momento, inclusive com a reserva em andamento. | UC18, 3.8 |
| RF37 | Alteração ou cancelamento feito por outra pessoa gera notificação ao dono e aos participantes. | 3.8, 3.11 |
| RF38 | O usuário consulta as próprias reservas, incluindo as participações, identificadas como tal. | UC20, 3.7 |
| RF39 | O gerente consulta as reservas das próprias equipes com o nome de quem reservou. O administrador consulta todas. | UC21, 3.10 |
| RF40 | Colaborador vê apenas "ocupado" nas reservas de outras pessoas. Gerente vê apenas "ocupado" nas reservas de equipes que não gerencia. | 3.10 |
| RF90 | As listas de reservas (minhas, da equipe e pendentes) têm filtros por categoria, recurso e período; minhas e da equipe também por situação; equipe e pendentes também por equipe. O período é escolhido num calendário de intervalo sempre visível. Os filtros ficam na URL e nunca ampliam o que o perfil pode ver. | UC13, UC16, 3.4 |
| RF91 | Equipamento e veículo são reservados no mesmo padrão de sala e estação: calendário visível na tela e início e fim ao lado (horário no modo por hora; primeiro e último dia no modo por dia). | UC14, 3.4 |

### 1.5 Pendências, notificações e auditoria

| ID | Requisito | Origem |
|---|---|---|
| RF60 | Tela única de pendências com reservas para aprovar, transferências de colaborador e passagens ou integrações de equipe, com filtro por tipo e botões aceitar e recusar. | UC29, 3.6 |
| RF61 | O gerente vê as pendências das próprias equipes. O administrador vê as de todas as equipes, incluindo as marcadas "sem gerente". | UC29, 3.6 |
| RF62 | A recusa de qualquer pendência aceita um motivo opcional, enviado na notificação para quem pediu. | 3.6, 3.11 |
| RF41 | Notificações internas, exibidas no sininho e em popup. Não há envio de notificação por e-mail. | UC22, 3.11 |
| RF42 | Geram notificação os eventos listados na seção 3.11: mudança, transferência, passagem e integração de equipe (pedido e resultado); reservas pendentes que mudaram de fila; inativação, reativação e edição de recurso que cancelou reservas; pedido e resultado de aprovação; cancelamento automático por falta de aprovação; alteração ou cancelamento por outra pessoa; inclusão ou remoção como participante; cancelamentos por mudança de funcionamento; bloqueio e anonimização de usuário. | 3.11 |
| RF43 | O aviso mostra um resumo de até 5 itens. A lista completa fica em uma timeline organizada por data. | 3.11 |
| RF76 | A notificação fica lida quando o usuário clica nela. Há o botão "marcar todas como lidas", e o sininho mostra o contador de não lidas. O popup de mudança de equipe exige confirmação explícita. | UC22, 3.11 |
| RF44 | Cada notificação pertence a um usuário. Quando há equipe envolvida, ela é registrada no payload. | 3.11, 4 |
| RF45 | O administrador consulta o log de auditoria, com filtro por tipo (ação de usuário, recusa por regra, ação automática, erro técnico) e por área (usuários, equipes, recursos, reservas, configurações). | UC23, 3.12 |
| RF77 | A auditoria registra as ações de usuário listadas na seção 3.12, as tentativas recusadas por regra ou falta de permissão (com a regra que recusou), as ações automáticas do sistema e os erros técnicos. Consultas e logins não são registrados. | 3.12 |

## 2. Requisitos não funcionais

### 2.1 Segurança e acesso

| ID | Requisito |
|---|---|
| RNF01 | Senhas são armazenadas somente como hash. |
| RNF02 | Toda operação da API verifica o perfil de quem executa e o escopo de equipe (administrador, gerente das equipes envolvidas, colaborador). |
| RNF03 | A visibilidade dos dados (nome de quem reservou, "ocupado", e-mail mascarado) é aplicada na resposta da API, de acordo com o perfil de quem consulta. |
| RNF04 | Links de convite (7 dias) e de recuperação de senha (1 hora) são de uso único e guardados somente como hash. |
| RNF05 | O bloqueio é verificado pela API a cada ação de reserva, sem depender de nova autenticação. |
| RNF23 | As credenciais do admin inicial ficam apenas em variáveis de ambiente, fora do código e do repositório. |
| RNF26 | A troca de senha pelo perfil exige a senha atual e invalida os links de redefinição ainda abertos. |
| RNF31 | Nenhum segredo aparece em log técnico, log de acesso do proxy ou auditoria: senha, hash, token, cookie e link de convite ou de redefinição de senha (a URL é gravada com `:token`). |

### 2.2 Integridade e consistência

| ID | Requisito |
|---|---|
| RNF06 | Não existe sobreposição de reservas para o mesmo recurso individual nem conflito de pessoa (RF26), mesmo com acessos simultâneos. O mecanismo técnico fica para a fase de arquitetura. |
| RNF07 | Repetição do mesmo pedido de reserva (clique duplo, nova tentativa de rede) não cria reserva duplicada. |
| RNF08 | Alterações simultâneas na mesma reserva são detectadas; a segunda é recusada e o usuário é avisado. |
| RNF09 | O estado da reserva é gravado em um único lugar (tabela de controle de status). |
| RNF10 | Alterações de reserva são atômicas: dados da reserva, participantes, controle de status e agenda de leitura são gravados na mesma transação. |
| RNF11 | Nenhum registro é apagado fisicamente. Recursos são inativados, usuários são bloqueados ou anonimizados. |
| RNF24 | O limite de 3 equipes por gerente é validado no momento do aceite, não só no envio do pedido. |
| RNF27 | O cancelamento automático de reservas não aprovadas roda de forma periódica e garante que nenhuma reserva pendente passe do prazo de 1 hora antes do início. Frequência **a definir** na arquitetura. |
| RNF28 | Ações em massa (inativação, edição de recurso, mudança de funcionamento, bloqueio, anonimização) reconferem a lista de reservas afetadas na hora de executar. |

### 2.3 Desempenho e escala

| ID | Requisito |
|---|---|
| RNF12 | Consultas mais usadas (agenda, lista de recursos, minhas reservas) respondem em até 1 segundo. Ações de escrita (criar, alterar, aprovar reserva) respondem em até 2 segundos. |
| RNF13 | Volume de referência do MVP: até 500 usuários, até 200 recursos e até 1.000 reservas por dia. |

### 2.4 Usabilidade e interface

| ID | Requisito |
|---|---|
| RNF14 | Sistema web responsivo, usável em celular. Sem aplicativo nativo. |
| RNF15 | Interface em português do Brasil. |
| RNF32 | Contraste: texto sobre superfície com pelo menos 4.5:1 (WCAG AA) e contorno de campo com pelo menos 3:1 (WCAG 1.4.11), com exceções explícitas e registradas no teste de contraste (ADR 0015). |
| RNF33 | Layout consistente entre as telas da área logada: navegação lateral no desktop e menu em folha no celular; conteúdo em cartões de mesmo respiro interno e mesma sombra (ADR 0015). |
| RNF34 | Campos de formulário no mesmo padrão dos cartões: sem borda, sombra leve e cantos quase retos (ADR 0017). O campo tem fundo próprio (`field`), e o anel de foco e o de erro passam de 3:1 (RNF32). O preenchimento contra o cartão fica em cerca de 1,1:1, **abaixo do 3:1 do WCAG 1.4.11 para identificar o campo em repouso**: é uma exceção aceita pela pessoa responsável (ADR 0017), registrada no teste de contraste; o campo se destaca pela sombra e pelo anel de foco. |
| RNF36 | Elementos só visuais, sem efeito em regra: apresentação animada das categorias no login, cadeado e chave em 3D no "Esqueci minha senha", desenhos em 3D das categorias e das equipes e saudação no menu. Com "reduzir movimento" ligado no sistema, a troca automática e a flutuação param; escolher uma categoria também para a troca. |
| RNF16 | Mensagens de erro de regra de negócio claras para o usuário, por exemplo "horário não está mais disponível", "limite de reservas ativas atingido", "este gerente já atingiu o limite de equipes", "este e-mail já está cadastrado" e "já existe uma transferência pendente para este colaborador". |
| RNF35 | Toda lista exibida é paginada na API, com no máximo 10 itens por página, usando o componente de lista do front. Seletores, agenda e calendário e a confirmação de impacto trazem o conjunto completo. |

### 2.5 Operação e implantação

| ID | Requisito |
|---|---|
| RNF17 | O sistema roda localmente com Docker, com o front-end, a API e o PostgreSQL. |
| RNF18 | A auditoria registra quem fez a ação (quando houver), quando, a ação e o que mudou (valor anterior e novo). |
| RNF19 | O sistema usa o horário de Brasília (`America/Sao_Paulo`) para funcionamento, reservas, prazos e exibição. As datas são gravadas em UTC no banco. |
| RNF25 | Em ambiente local, os e-mails (convite e recuperação de senha) vão para um servidor de e-mail de teste no Docker. Ferramenta **a definir** na arquitetura. |
| RNF29 | Erros técnicos entram na auditoria de forma resumida para o admin. O detalhe técnico (pilha de erro) fica no log da aplicação, separado. |

### 2.6 Privacidade

| ID | Requisito |
|---|---|
| RNF20 | Dados pessoais coletados: só nome e e-mail. Os dados ficam guardados enquanto a pessoa for usuária, e quem sai da empresa é anonimizado (RF81). |
| RNF21 | O nome de quem reservou é visível somente conforme a regra de visibilidade (RF39, RF40). A busca de participantes expõe só nome e equipe (RF59). |
| RNF30 | Nos registros de auditoria e nas mensagens de erro técnico, o e-mail é gravado e exibido mascarado, inclusive para o administrador. |

## 3. Fora do escopo do MVP

Mesmo da seção 5 do documento de casos de uso: notificações por e-mail (e-mail só no convite e na recuperação de senha), integração com calendários externos, app nativo, retirada/devolução/check-in, relatórios e dashboards, pagamento, recriação automática de reservas na reativação de recurso, exportação de dados pessoais pelo usuário e fuso horário configurável.

## 4. Pendências

Não há pendências de regra de negócio. Os itens restantes são da fase de arquitetura e estão listados na seção 6 do documento de casos de uso (inclusive a frequência da rotina de cancelamento automático, RNF27, e a ferramenta de e-mail de teste, RNF25).
