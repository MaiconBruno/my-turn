import '@fontsource-variable/inter';
// Só o título do login e do "Esqueci minha senha" (`font-title`, em src/index.css).
import '@fontsource-variable/space-grotesk';

/**
 * Tipografia do Falqon. É onde a fonte do app é definida (o título do login tem a sua, ADR 0021): troque `family` aqui para trocar a
 * fonte do app inteiro. A fonte é hospedada no próprio app (pacote `@fontsource-variable/inter`,
 * importado acima), sem chamada a CDN de terceiros. Ela é aplicada no boot (`applyTypography`, em
 * main.tsx) e chega às classes do Tailwind (`font-sans`) por meio do `@theme` de src/index.css.
 *
 * Se trocar a fonte, troque também o pacote e o `import` acima. O nome em `family` tem de ser o
 * mesmo `font-family` que o pacote declara (no Inter, `Inter Variable`).
 */

export interface Typography {
  /** Nome da família, como o pacote de fonte a declara no `@font-face`. */
  family: string;
  /** Fontes de reserva, usadas enquanto a fonte principal não carrega. */
  fallback: readonly string[];
  /**
   * Recursos OpenType ligados no corpo do app (ex.: `cv11`, a letra "a" de um andar). Lista vazia
   * deixa os padrões da fonte. Os pesos não entram aqui: a Inter variável já traz todos (100 a 900).
   */
  features: readonly string[];
}

export const TYPOGRAPHY: Typography = {
  family: 'Inter Variable',
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
  features: ['cv11'],
};

const STYLE_ID = 'falqon-typography';

/** Lista de fontes em formato de CSS: a família principal, com aspas, e depois as reservas. */
export function fontStack(typography: Typography = TYPOGRAPHY): string {
  return [`"${typography.family}"`, ...typography.fallback].join(', ');
}

/** Recursos OpenType em formato de CSS (`"cv11"`), ou `normal` quando a lista é vazia. */
export function fontFeatureSettings(typography: Typography = TYPOGRAPHY): string {
  return typography.features.length === 0
    ? 'normal'
    : typography.features.map((feature) => `"${feature}"`).join(', ');
}

/**
 * Gera o CSS da tipografia no `:root`, nas variáveis que o `@theme` e o `body` de index.css
 * consomem.
 */
export function typographyCss(typography: Typography = TYPOGRAPHY): string {
  return `:root {\n  --font-app: ${fontStack(typography)};\n  --font-features: ${fontFeatureSettings(typography)};\n}\n`;
}

/** Coloca a tipografia no `<head>` numa tag `<style>` própria. Chamar de novo troca a fonte. */
export function applyTypography(
  typography: Typography = TYPOGRAPHY,
  doc: Document = document,
): void {
  let style = doc.getElementById(STYLE_ID);
  if (!style) {
    style = doc.createElement('style');
    style.id = STYLE_ID;
    doc.head.appendChild(style);
  }
  style.textContent = typographyCss(typography);
}
