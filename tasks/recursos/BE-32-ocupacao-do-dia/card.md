# BE-32 · Leitura de ocupação do recurso no dia

- **Feature:** recursos
- **Área:** Back-end
- **Fase:** 9 (Mapas de reserva)
- **Roadmap:** 9.2
- **Origem:** ADR 0016, RF21, RF22, RF86, RNF12, RNF21
- **Depende de:** [BE-31](../../recursos/BE-31-modo-ocupacao-espaco/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Endpoint de leitura que devolve, para um recurso e uma data, os lugares ou slots (total, ocupados, de quem, "meu") conforme o tipo de espaço. Sai do lado de leitura (`RESERVATION_AGENDA_VIEW`, ADR 0004), com nomes só quando a visibilidade permitir (RF40, RNF21).

## Fora do escopo

Escrita de reserva e qualquer tela.

## Pronto quando

Teste unitário por tipo de espaço e por perfil (visibilidade do nome), teste de integração com volume (consulta ≤ 1 s, RNF12), contrato no Scalar.

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
