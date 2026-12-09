import { describe, expect, it } from 'vitest';
import { applyPalette, COLOR_TOKENS, PALETTE, paletteCss, type Palette } from './palette';

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

describe('paleta de cores (src/theme/palette.ts)', () => {
  it('RNF14: a paleta padrão define todos os tokens do modo claro', () => {
    for (const token of COLOR_TOKENS) {
      expect(PALETTE.colors[token]).toBeTruthy();
    }
  });

  it('gera :root com o raio base e todos os tokens', () => {
    const css = paletteCss();

    expect(css).toMatch(
      new RegExp(
        `^:root \\{\\n {2}--radius: 0\\.375rem;\\n {2}--background: ${escape(PALETTE.colors.background)};`,
      ),
    );
    for (const token of COLOR_TOKENS) {
      expect(css).toContain(`--${token}:`);
    }
  });

  it('troca a paleta: uma troca de valor aparece no CSS gerado', () => {
    const custom: Palette = {
      ...PALETTE,
      colors: { ...PALETTE.colors, primary: '#0b5fff' },
    };

    expect(paletteCss(custom)).toContain('--primary: #0b5fff;');
  });

  it('applyPalette cria uma única tag de estilo e a atualiza em nova chamada', () => {
    applyPalette(PALETTE);
    applyPalette({ ...PALETTE, radius: '1rem' });

    const styles = document.querySelectorAll('style#falqon-palette');
    expect(styles).toHaveLength(1);
    expect(styles[0]?.textContent).toContain('--radius: 1rem;');
    styles[0]?.remove();
  });
});
