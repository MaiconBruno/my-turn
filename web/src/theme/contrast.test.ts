import { describe, expect, it } from 'vitest';
import { contrastRatio, hexToRgb, relativeLuminance } from './contrast';
import { PALETTE } from './palette';

/** Pares fundo/texto que aparecem juntos na interface. Cada um precisa de no mínimo 4.5:1 (WCAG AA). */
const PAIRS: Array<[bg: keyof typeof PALETTE.colors, fg: keyof typeof PALETTE.colors]> = [
  ['background', 'foreground'],
  ['canvas', 'foreground'],
  ['canvas', 'muted-foreground'],
  ['card', 'card-foreground'],
  ['popover', 'popover-foreground'],
  ['primary', 'primary-foreground'],
  ['secondary', 'secondary-foreground'],
  ['muted', 'muted-foreground'],
  ['accent', 'accent-foreground'],
  ['destructive', 'destructive-foreground'],
  ['success', 'success-foreground'],
  ['warning', 'warning-foreground'],
  ['info', 'info-foreground'],
  ['status-pending', 'status-pending-foreground'],
  ['status-confirmed', 'status-confirmed-foreground'],
  ['status-refused', 'status-refused-foreground'],
  ['status-cancelled', 'status-cancelled-foreground'],
  // Texto de superfície: o link do Button `link` usa `text-primary` sobre o cartão branco.
  ['card', 'primary'],
  // Agenda: chip de reserva (selo de horário e nome) e dia por superfície.
  ['card', 'muted-foreground'],
  ['muted', 'foreground'],
  // Campos sem borda (ADR 0017): texto digitado, texto de apoio e mensagem de erro sobre o fundo do campo.
  ['field', 'foreground'],
  ['field', 'muted-foreground'],
  ['field', 'destructive'],
];

/** Contornos de controles (botões de contorno e o `ui/checkbox`, que ainda têm borda `input`): WCAG 1.4.11 pede 3:1 sobre a superfície. */
const NON_TEXT: Array<[bg: keyof typeof PALETTE.colors, edge: keyof typeof PALETTE.colors]> = [
  ['card', 'input'],
  ['background', 'input'],
  // Campo sem borda (ADR 0017): o anel de foco e o de erro precisam de 3:1 sobre o campo.
  ['field', 'foreground'],
  ['field', 'destructive'],
];

/**
 * ADR 0017: o preenchimento do campo contra o cartão fica em cerca de 1,1:1, abaixo do 3:1 do
 * WCAG 1.4.11 (exceção aceita pela pessoa responsável). O campo é sinalizado pela sombra e pelo
 * anel de foco e de erro, que passam de 3:1 acima.
 */
const FIELD_FILL_BELOW_3 = ['card|field', 'background|field'];

describe('contraste WCAG (src/theme/contrast.ts)', () => {
  it('calcula os extremos: preto sobre branco dá 21:1 e a mesma cor dá 1:1', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#808080', '#808080')).toBeCloseTo(1, 5);
  });

  it('aceita HEX curto e longo, e recusa outros formatos', () => {
    expect(hexToRgb('#fff')).toEqual([255, 255, 255]);
    expect(hexToRgb('#FB7B52')).toEqual([251, 123, 82]);
    expect(relativeLuminance('#fff')).toBeCloseTo(1, 5);
    expect(() => hexToRgb('oklch(0.7 0.1 50)')).toThrow(/HEX/);
  });

  /**
   * Exceções aceitas pelo responsável do projeto: texto branco sobre a primária e a secundária
   * laranjas fica abaixo de 4.5:1. Qualquer outro par abaixo do mínimo reprova o teste.
   * Para remover uma exceção, troque a cor ou o texto e apague a linha daqui.
   */
  const KNOWN_BELOW_AA: Record<string, string> = {
    'primary|primary-foreground': 'laranja #FB7B52 com branco (decisão do responsável, 2026-12-09)',
    'secondary|secondary-foreground':
      'laranja #FC9E42 com branco (decisão do responsável, 2026-12-09)',
    'card|primary': 'texto laranja em link sobre branco (consequência da exceção acima)',
  };

  it('RNF14 (acessibilidade): todo par fundo/texto da paleta passa de 4.5:1, salvo exceções listadas', () => {
    for (const [bg, fg] of PAIRS) {
      if (KNOWN_BELOW_AA[`${bg}|${fg}`]) continue;
      const ratio = contrastRatio(PALETTE.colors[bg], PALETTE.colors[fg]);
      expect(ratio, `${bg} sobre ${fg}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('RNF32: contorno de controle (campo) passa de 3:1 sobre a superfície', () => {
    for (const [bg, edge] of NON_TEXT) {
      const ratio = contrastRatio(PALETTE.colors[bg], PALETTE.colors[edge]);
      expect(ratio, `contorno ${edge} sobre ${bg}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('RNF32/RNF34 (ADR 0017): o preenchimento do campo é a exceção registrada, e o texto dele passa', () => {
    for (const key of FIELD_FILL_BELOW_3) {
      const [bg, fill] = key.split('|') as [
        keyof typeof PALETTE.colors,
        keyof typeof PALETTE.colors,
      ];
      const ratio = contrastRatio(PALETTE.colors[bg], PALETTE.colors[fill]);
      expect(ratio, `${fill} sobre ${bg}`).toBeLessThan(3);
      expect(ratio, `${fill} sobre ${bg}`).toBeGreaterThan(1);
    }
  });

  it('as exceções de contraste continuam com o mesmo texto e cor, para ninguém piorar sem notar', () => {
    expect(Object.keys(KNOWN_BELOW_AA).sort()).toEqual([
      'card|primary',
      'primary|primary-foreground',
      'secondary|secondary-foreground',
    ]);
    for (const key of Object.keys(KNOWN_BELOW_AA)) {
      const [bg, fg] = key.split('|') as [keyof typeof PALETTE.colors, keyof typeof PALETTE.colors];
      expect(contrastRatio(PALETTE.colors[bg], PALETTE.colors[fg])).toBeLessThan(4.5);
    }
  });
});
