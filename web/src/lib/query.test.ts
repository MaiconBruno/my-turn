import { describe, expect, it } from 'vitest';
import { createQueryClient } from './query';

describe('lib/query', () => {
  it('infra: cria um QueryClient novo a cada chamada, com dados válidos por 30 segundos', () => {
    const first = createQueryClient();

    expect(first).not.toBe(createQueryClient());
    expect(first.getDefaultOptions().queries?.staleTime).toBe(30_000);
  });
});
