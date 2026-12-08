import { describe, expect, it } from 'vitest';
import { cn } from './utils';

const classes = (hidden: boolean) => cn('px-2 py-1', hidden && 'hidden', 'px-4');

describe('cn', () => {
  it('infra: junta classes, ignora as falsas e deixa a última vencer no conflito do Tailwind', () => {
    expect(classes(false)).toBe('py-1 px-4');
    expect(classes(true)).toBe('py-1 hidden px-4');
  });
});
