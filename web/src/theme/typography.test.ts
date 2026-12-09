import { describe, expect, it } from 'vitest';
import {
  applyTypography,
  fontFeatureSettings,
  fontStack,
  TYPOGRAPHY,
  typographyCss,
  type Typography,
} from './typography';

describe('tipografia (src/theme/typography.ts)', () => {
  it('RNF14: a fonte padrão é a Inter, com reservas de sistema', () => {
    expect(TYPOGRAPHY.family).toBe('Inter Variable');
    expect(TYPOGRAPHY.fallback).toContain('sans-serif');
  });

  it('monta a pilha de fontes com a família principal entre aspas e depois as reservas', () => {
    expect(fontStack()).toBe('"Inter Variable", ui-sans-serif, system-ui, sans-serif');
  });

  it('liga o recurso cv11 (a de um andar) por padrão', () => {
    expect(TYPOGRAPHY.features).toEqual(['cv11']);
    expect(fontFeatureSettings()).toBe('"cv11"');
  });

  it('RNF14: sem recursos configurados, usa o padrão da fonte (normal)', () => {
    expect(fontFeatureSettings({ ...TYPOGRAPHY, features: [] })).toBe('normal');
  });

  it('lista vários recursos separados por vírgula', () => {
    expect(fontFeatureSettings({ ...TYPOGRAPHY, features: ['cv11', 'ss01'] })).toBe(
      '"cv11", "ss01"',
    );
  });

  it('gera :root com --font-app e --font-features, as variáveis que o @theme e o body consomem', () => {
    expect(typographyCss()).toBe(
      ':root {\n  --font-app: "Inter Variable", ui-sans-serif, system-ui, sans-serif;\n  --font-features: "cv11";\n}\n',
    );
  });

  it('troca a fonte: uma nova família aparece no CSS gerado', () => {
    const custom: Typography = { ...TYPOGRAPHY, family: 'Geist Variable' };

    expect(typographyCss(custom)).toContain('--font-app: "Geist Variable", ');
  });

  it('applyTypography cria uma única tag de estilo e a atualiza em nova chamada', () => {
    applyTypography();
    applyTypography({ ...TYPOGRAPHY, fallback: ['serif'] });

    const styles = document.querySelectorAll('style#falqon-typography');
    expect(styles).toHaveLength(1);
    expect(styles[0]?.textContent).toContain('"Inter Variable", serif;');
    styles[0]?.remove();
  });
});
