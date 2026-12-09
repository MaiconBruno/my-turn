# FE-24 · E2E dos mapas e listas de reserva

- **Feature:** recursos
- **Área:** Testes
- **Fase:** 9 (Mapas de reserva)
- **Roadmap:** 9.9
- **Origem:** ADR 0009, ADR 0016, UC13, UC14
- **Depende de:** [FE-18](../../recursos/FE-18-mapa-sala-individual/card.md), [FE-19](../../recursos/FE-19-mapa-mesa-compartilhada/card.md), [FE-20](../../recursos/FE-20-mapa-sala-reuniao/card.md), [FE-21](../../recursos/FE-21-caixa-perifericos/card.md), [FE-22](../../recursos/FE-22-lista-veiculos/card.md), [FE-23](../../reservas/FE-23-fluxo-reserva-passos/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Teste de ponta a ponta com o UC no nome para cada visualização: sala individual, mesa compartilhada, sala de reunião, caixa de periféricos e veículos (UC13, UC14).

## Fora do escopo

Teste de linha: o E2E cobre caso de uso.

## Pronto quando

`make test-e2e` verde em desktop e celular, e a definição de pronto do CLAUDE.md.

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
