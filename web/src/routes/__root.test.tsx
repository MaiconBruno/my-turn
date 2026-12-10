import { describe, expect, it } from 'vitest';
import { renderRoute } from '@/test/render';

describe('layout raiz', () => {
  it('infra: rota inexistente mostra "página não encontrada" com volta para o início', async () => {
    const { screen, user } = await renderRoute('/rota-que-nao-existe');

    expect(
      await screen.findByRole('heading', { name: 'Página não encontrada' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Voltar para o início' }));

    expect(await screen.findByRole('heading', { name: 'Falqon My Turn' })).toBeInTheDocument();
  });
});
