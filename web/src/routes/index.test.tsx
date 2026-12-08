import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/render';

describe('página inicial', () => {
  it('infra: mostra o nome do sistema e para que ele serve', async () => {
    const { screen } = await renderRoute('/');

    expect(await screen.findByRole('heading', { name: 'Falqon' })).toBeInTheDocument();
    expect(screen.getByText(/reserva de salas, estações de trabalho/i)).toBeInTheDocument();
  });
});
