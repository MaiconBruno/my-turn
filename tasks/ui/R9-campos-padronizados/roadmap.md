# R.9 · Campos de formulário padronizados (sem borda) — roadmap

- **Status:** em revisão (branch `refactor/ui-r9-campos-padronizados`, empilhada sobre a do R.5)
- **Fase:** Redesenho visual (ADR 0015)
- **Roadmap geral:** [markdown/roadmap.md](../../../markdown/roadmap.md), item R.9
- **Card:** [card.md](card.md)

## Entregas

- [x] ADR 0017 aceita pela pessoa responsável (2026-12-09)
- [x] `Textarea` em `shared/` e uso na descrição do recurso (`ResourceForm`)
- [x] `Field`, `SelectField` e `FieldInput` (horários, motivo da recusa) no novo padrão (`field-style.ts`)
- [x] Token `field` e pares novos em `contrast.test.ts`; exceção do preenchimento registrada
- [x] `Fields.test.tsx` (padrão, erro, desligado, digitação) e vitrine com `Textarea` e `FieldInput`

## Pendências conhecidas

- `ui/checkbox` (gerado pela CLI) mantém a borda; fica como está, pois `components/ui/` não se edita à mão.
- Conferência visual em celular (RNF14) pela pessoa responsável.
