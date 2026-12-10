# FE-18 · Mapa do espaço (`SpaceMap`) em SVG: cabine, mesa e sala de reunião

- **Feature:** recursos
- **Área:** Front-end
- **Fase:** 9 (Mapas de reserva)
- **Roadmap:** 9.3
- **Origem:** ADR 0016, RF21, RF22, RF86, RNF14, RNF32
- **Depende de:** [BE-32](../../recursos/BE-32-ocupacao-do-dia/card.md), [R.6](../../ui/R6-telas-em-bento/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Componente `SpaceMap` em `components/shared/agenda/` e o mapa na tela do recurso (sala e estação), desenhado em SVG conforme o tipo de espaço: **cabine** (mesa com monitor e uma cadeira), **mesa compartilhada** (mesa comprida com os lugares A1 a An dos dois lados) e **sala de reunião** (mesa oval com uma cadeira por lugar da capacidade). Mostra o **dia inteiro** escolhido (decisão da pessoa responsável, 2026-12-09): cada lugar lista os horários ocupados e segue livre enquanto sobrar horário no funcionamento. O lugar ocupado tem um círculo com as iniciais de quem reservou (genérico quando o nome não é visível, RF40); o livre tem "+" e, na cabine e na mesa, clicar nele inicia a reserva. Na sala de reunião a reserva é da sala inteira: uma ação só, abaixo do desenho, e as cadeiras ocupadas são o dono mais os participantes (RF32). O desenho é uma planta vista de cima (piso, paredes, janela, porta e plantas; cadeiras com encosto viradas para a mesa) e **não tem lista abaixo** (decisão da pessoa responsável, 2026-12-09: a lista repetia o desenho). Estado livre/ocupado/meu/encerrado nunca só por cor: cada cadeira tem nome acessível com lugar, estado e horários, é focável quando abre a reserva (Enter ou espaço), uma linha abaixo do desenho descreve o lugar sob o mouse ou o foco (ou resume os lugares livres) e uma legenda com ícones explica as cores.

## Fora do escopo

Criar mesa compartilhada pela tela (FE-19), cadeiras reagindo aos participantes na nova reserva (FE-20) e regras de reserva.

## Pronto quando

Teste de componente (carregando, vazio, erro, livre, ocupado, meu), teclado e leitor de tela, contraste (RNF32) e a definição de pronto do CLAUDE.md.

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
