import { describe, expect, it, vi } from 'vitest';
import { uuid } from './uuid';

describe('uuid', () => {
  it('RNF07: gera UUID v4 sem depender de contexto seguro', () => {
    const random = vi.spyOn(crypto, 'randomUUID');
    const first = uuid();

    expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(uuid()).not.toBe(first);
    expect(random).not.toHaveBeenCalled();
  });
});
