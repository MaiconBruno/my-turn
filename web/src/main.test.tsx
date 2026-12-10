import { screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('main', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('infra: monta a aplicação no #root do index.html', async () => {
    document.body.innerHTML = '<div id="root"></div>';

    await import('./main');

    expect(
      await screen.findByRole('heading', { name: 'Falqon My Turn' }, { timeout: 15000 }),
    ).toBeInTheDocument();
  }, 20000);

  it('infra: falha com mensagem clara quando o #root não existe', async () => {
    await expect(import('./main')).rejects.toThrow('Elemento #root não encontrado');
  });
});
