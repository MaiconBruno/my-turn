# FE-18 · Mapa do espaço (`SpaceMap`) e sala individual

- **Feature:** recursos
- **Área:** Front-end
- **Fase:** 9 (Mapas de reserva)
- **Roadmap:** 9.3
- **Origem:** ADR 0016, RF21, RF22, RF86, RNF14, RNF32
- **Depende de:** [BE-32](../../recursos/BE-32-ocupacao-do-dia/card.md), [R.6](../../ui/R6-telas-em-bento/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Componente `SpaceMap` em `components/shared/agenda/` e o mapa da sala individual: um espaço desenhado em cartão, com o lugar livre clicável ("abrir") que inicia a reserva e o ocupado em cinza com o ícone de quem reservou (círculo com as iniciais; genérico quando o nome não é visível. Foto de usuário não existe no sistema). Estado livre/ocupado/meu com ícone e texto, nunca só cor.

## Fora do escopo

Mesa compartilhada (FE-19), sala de reunião (FE-20) e regras de reserva.

## Pronto quando

Teste de componente (carregando, vazio, erro, livre, ocupado, meu), teclado e leitor de tela, contraste (RNF32) e a definição de pronto do CLAUDE.md.

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
