# R.9 · Campos de formulário padronizados (sem borda)

- **Feature:** ui
- **Área:** Front-end
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap:** R.9
- **Origem:** ADR 0017, ADR 0015, RNF14, RNF32, RNF33
- **Depende de:** [R.5](../../ui/R5-wrappers-shadcn/card.md)
- **Progresso:** [roadmap.md](roadmap.md)

## O quê e por quê

Padronizar `Field`, `SelectField` e o novo `Textarea` (hoje a descrição do recurso é um input de uma linha) com o mesmo visual dos cartões: sem borda, sombra leve, cantos levemente arredondados quase quadrados (`rounded-sm`). Ajuste por `className` em `components/shared/`; `components/ui/` fica intacto.

O RNF32 exige 3:1 de contorno de campo. Sem borda, o contraste vem do fundo do campo contra o cartão, e o contorno aparece só no foco e no erro (ADR 0017).

## Fora do escopo

Mudar regra de validação ou textos; trocar o `<select>` nativo por Radix (descartado na ADR 0015).

## Pronto quando

Testes próprios de `Field`, `SelectField` e `Textarea` (estados normal, foco, erro, desligado); pares novos em `contrast.test.ts` (RNF32); telas de formulário conferidas em celular (RNF14).

E a definição de pronto do [CLAUDE.md](../../../CLAUDE.md).
