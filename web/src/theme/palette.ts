/**
 * Paleta de cores do Falqon (somente modo claro). É o único lugar onde as cores são definidas:
 * troque os valores aqui para trocar o tema inteiro. Ela é aplicada no boot (`applyPalette`, em
 * main.tsx) e lida pelos componentes do Shadcn por meio das classes do Tailwind (`bg-primary` etc.).
 *
 * Os nomes dos tokens são os do Shadcn (components/ui/). Não renomeie sem ajustar o `@theme`
 * de src/index.css. Valores em HEX (#rgb ou #rrggbb): o teste de contraste (contrast.test.ts)
 * só lê HEX, e cada par fundo/texto precisa passar de 4.5:1 (WCAG AA).
 *
 * Os tokens de estado (success, warning, info, status-*) são as cores de sinal do app. Os
 * status-* são as cores dos estados de reserva (pendente, confirmada, recusada, cancelada).
 */

export const COLOR_TOKENS = [
  'background',
  'canvas',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'destructive',
  'destructive-foreground',
  'success',
  'success-foreground',
  'warning',
  'warning-foreground',
  'info',
  'info-foreground',
  'status-pending',
  'status-pending-foreground',
  'status-confirmed',
  'status-confirmed-foreground',
  'status-refused',
  'status-refused-foreground',
  'status-cancelled',
  'status-cancelled-foreground',
  'border',
  'input',
  'field',
  'ring',
] as const;

export type ColorToken = (typeof COLOR_TOKENS)[number];

export interface Palette {
  /** Raio base dos cantos (ex.: `0.625rem`). */
  radius: string;
  colors: Record<ColorToken, string>;
}

export const PALETTE: Palette = {
  radius: '0.375rem',
  colors: {
    background: '#ffffff',
    canvas: '#f4f4f5',
    foreground: '#0a0a0a',
    card: '#ffffff',
    'card-foreground': '#0a0a0a',
    popover: '#ffffff',
    'popover-foreground': '#0a0a0a',
    primary: '#FB7B52',
    'primary-foreground': '#ffffff',
    secondary: '#FC9E42',
    'secondary-foreground': '#ffffff',
    muted: '#f5f5f5',
    'muted-foreground': '#6b6b6b',
    accent: '#f5f5f5',
    'accent-foreground': '#171717',
    destructive: '#c53030',
    'destructive-foreground': '#ffffff',
    success: '#15803d',
    'success-foreground': '#ffffff',
    warning: '#b45309',
    'warning-foreground': '#ffffff',
    info: '#1d4ed8',
    'info-foreground': '#ffffff',
    'status-pending': '#b45309',
    'status-pending-foreground': '#ffffff',
    'status-confirmed': '#15803d',
    'status-confirmed-foreground': '#ffffff',
    'status-refused': '#c53030',
    'status-refused-foreground': '#ffffff',
    'status-cancelled': '#525252',
    'status-cancelled-foreground': '#ffffff',
    border: '#e5e5e5',
    input: '#8f8f8f',
    // Fundo dos campos sem borda (ADR 0017): um tom abaixo do cartão, com texto de 4.5:1.
    field: '#efeff1',
    ring: '#a1a1a1',
  },
};

const STYLE_ID = 'falqon-palette';

/** Gera o CSS da paleta no `:root`, com o raio base. */
export function paletteCss(palette: Palette = PALETTE): string {
  const lines = [`  --radius: ${palette.radius};`];
  for (const token of COLOR_TOKENS) lines.push(`  --${token}: ${palette.colors[token]};`);
  return `:root {\n${lines.join('\n')}\n}\n`;
}

/** Coloca a paleta no `<head>` numa tag `<style>` própria. Chamar de novo troca a paleta. */
export function applyPalette(palette: Palette = PALETTE, doc: Document = document): void {
  let style = doc.getElementById(STYLE_ID);
  if (!style) {
    style = doc.createElement('style');
    style.id = STYLE_ID;
    doc.head.appendChild(style);
  }
  style.textContent = paletteCss(palette);
}
