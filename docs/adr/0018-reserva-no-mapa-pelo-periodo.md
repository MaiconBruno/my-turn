# 0018 — Reserva no mapa pelo período escolhido

- **Status:** aceita (2026-12-09, pela pessoa responsável); o lugar da reserva no mapa (a tela do recurso) foi substituído pela [0019](0019-nova-reserva-no-mapa-e-catalogo-sem-passos.md)
- **Data:** 2026-12-09
- **Contexto:** pela ADR 0016, o mapa do espaço mostrava o dia inteiro e clicar num lugar livre levava à tela de nova reserva, onde a pessoa ainda escolhia data e horário. A pessoa responsável apontou que a ordem estava invertida: só com data e horário dá para saber o que está ocupado, e não faz sentido ir para outra tela quando o período já foi escolhido. Ao testar a escolha de lugar na mesa, o lugar clicado (A3) não era o que aparecia depois (A1), porque a mesa não grava assento (ADR 0016).
- **Decisão:**
  - **Primeiro o período, depois o mapa.** Na tela do recurso (sala e estação), a pessoa escolhe a data no calendário e o início e o fim (abaixo do calendário); só então o mapa aparece, mostrando o que está ocupado **nesse período** (o que cruza o período conta; o resto do dia não). O período vai para a URL (`inicio`, `fim`).
  - **A reserva é feita no próprio mapa**, por um botão "Reservar das HH:MM às HH:MM", sem trocar de tela, com a mesma chamada à API (`POST /reservations`) e a mesma chave de pedido (RNF07). Na sala de reunião, os participantes e, para gerente e admin, o "em nome de" ficam ali mesmo. Depois de reservar, aviso curto e o mapa atualizado.
  - **Nenhum lugar é clicável.** O desenho só informa; na cabine e na sala de reunião há um alvo só, e na mesa a reserva ocupa um dos lugares livres, sem lugar marcado (como na 0016). A tela diz isso em texto.
  - **Esta ADR substitui, da 0016, o trecho "os livres como botão; clicar num livre inicia a reserva do recurso".** O resto da 0016 segue valendo: sem entidade de assento, mesa por soma de lugares, leitura de ocupação no lado de leitura.
- **Alternativas descartadas:**
  - *Manter o mapa do dia com clique levando à nova reserva:* a ocupação do dia não diz se o horário pretendido está livre, e a pessoa escolhe o período duas vezes.
  - *Escolher o lugar na mesa sem gravar:* o lugar mostrado depois não é o escolhido; engana a pessoa.
  - *Gravar o lugar escolhido (assento nomeado):* pede entidade ou coluna de assento, trava por assento e mudança no comando de reserva; fica para quando pedirem, com ADR própria.
- **Consequências:**
  - Sala e estação se reservam pelo mapa; o link "Reservar" do cartão do recurso fica só para veículo e equipamento, e `/reservas/nova` segue para eles e para quem chega pela lista de reservas.
  - O passo "data e horário antes do recurso" antecipa parte do FE-23 para sala e estação.
  - Revisitar se pedirem assento nomeado na mesa.
