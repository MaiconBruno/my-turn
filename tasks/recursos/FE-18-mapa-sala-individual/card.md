# FE-18 · Mapa do espaço (`SpaceMap`) em SVG: cabine, mesa e sala de reunião

- **Feature:** recursos
- **Área:** Front-end
- **Fase:** 9 (Mapas de reserva)
- **Roadmap:** 9.3
- **Origem:** ADR 0016, RF21, RF22, RF86, RNF14, RNF32
- **Depende de:** [BE-32](../../recursos/BE-32-ocupacao-do-dia/card.md), [R.6](../../ui/R6-telas-em-bento/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Componente `SpaceMap` em `components/shared/agenda/` e o mapa em "Nova reserva" (sala e estação; ADR 0019), desenhado em SVG conforme o tipo de espaço: **cabine** (mesa com monitor e uma cadeira), **mesa compartilhada** (mesa comprida com os lugares A1 a An dos dois lados) e **sala de reunião** (mesa oval com uma cadeira por lugar da capacidade). **Primeiro o período, depois o mapa** (ADR 0018, decisão da pessoa responsável, 2026-12-09): com a data do calendário da tela e o início e o fim escolhidos no cartão do recurso (na URL, `inicio` e `fim`), o mapa mostra o que está ocupado nesse período, e a reserva é feita ali, por um botão "Reservar das HH:MM às HH:MM", sem trocar de tela. Nenhum lugar é clicável: na mesa a reserva ocupa um dos livres, sem lugar marcado, e a tela diz isso. O lugar ocupado tem um círculo com as iniciais de quem reservou (genérico quando o nome não é visível, RF40); o livre é a cadeira vazia. Na sala de reunião a reserva é da sala inteira, com participantes escolhidos no próprio mapa, e as cadeiras ocupadas são o dono mais os participantes (RF32); gerente e admin podem reservar em nome de outra pessoa (RF24). O desenho é uma planta vista de cima (piso, paredes, janela, porta e plantas; cadeiras com encosto viradas para a mesa) e **não tem lista abaixo** (decisão da pessoa responsável, 2026-12-09: a lista repetia o desenho). Estado livre/ocupado/meu/encerrado nunca só por cor: cada cadeira tem nome acessível com lugar, estado e horários (sem efeito de mouse), uma linha abaixo do desenho resume os lugares livres e uma legenda com ícones explica as cores. Layout (a partir da ADR 0019 em `/reservas/nova`, sem a agenda; a reserva é confirmada num popup). Layout da tela (pedido da pessoa responsável): à esquerda (40%), o cartão do recurso (tipo, local, capacidade e descrição) e, embaixo, o calendário ocupando a largura do cartão, com o início e o fim abaixo dele; à direita (60%), só o mapa, com a data e o horário escolhidos como título, centralizado. As duas colunas terminam na mesma altura, sem vão. No celular vêm o recurso, a data e o horário, e depois o mapa.

Com mais de 8 lugares, a mesa compartilhada e a sala de reunião são desenhadas na vertical, em qualquer tela (pedido da pessoa responsável, 2026-12-10).

## Fora do escopo

Criar mesa compartilhada pela tela (FE-19), cadeiras reagindo aos participantes na nova reserva (FE-20) e regras de reserva.

## Pronto quando

Teste de componente (carregando, vazio, erro, livre, ocupado, meu), teclado e leitor de tela, contraste (RNF32) e a definição de pronto do CLAUDE.md.

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
