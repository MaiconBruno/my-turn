import { describe, expect, it } from 'vitest';
import { initials } from './initials';

describe('iniciais', () => {
  it('RNF14: usa o primeiro e o último nome', () => {
    expect(initials('Lívia Maria Tavares')).toBe('LT');
    expect(initials('Caio')).toBe('C');
  });
});
