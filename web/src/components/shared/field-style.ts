/**
 * Visual dos campos de formulário (ADR 0017, RNF34): sem borda, sombra leve e cantos quase retos,
 * como os cartões. O contraste vem do fundo `field` e do anel de foco e de erro (RNF32).
 * Entra por `className` nos componentes de `shared/`; `components/ui/` não é editado.
 */
export const FIELD_CLASS =
  'rounded-sm border-0 bg-field shadow-(--shadow-card) focus-visible:ring-2 focus-visible:ring-foreground aria-invalid:ring-2 aria-invalid:ring-destructive';
