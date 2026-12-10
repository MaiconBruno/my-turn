import { describe, expect, it } from 'vitest';
import { toPage } from './pagination';

describe('página na URL', () => {
  it('RNF35: só guarda páginas a partir da segunda', () => {
    expect(toPage('3')).toBe(3);
    expect(toPage(2.7)).toBe(2);
    expect(toPage('1')).toBeUndefined();
    expect(toPage('x')).toBeUndefined();
    expect(toPage(undefined)).toBeUndefined();
  });
});
