import { screen, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { fakeApi } from '@/test/admin';
import { server } from '@/test/msw/server';
import { renderRoute } from '@/test/render';
import { me, room } from '@/test/reservations';

describe('erro e carregamento da tela', () => {
  it('RNF16: a tela que quebra mostra a mensagem do catálogo e deixa tentar de novo', async () => {
    const silence = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    // Resposta fora do formato: a tela falha ao desenhar.
    fakeApi({ '/resources': {} }, {}, me);
    const { user } = await renderRoute('/reservas/nova');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível concluir a operação.',
    );
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    silence.mockRestore();
    warn.mockRestore();
  });

  it('UC13: ao trocar de semana, o recurso continua na tela enquanto a agenda chega', async () => {
    const agenda = { resource: room, businessHours: [], entries: [] };
    fakeApi({ '/resources/s1/agenda': agenda }, {}, me);
    const { user } = await renderRoute('/recursos/s1?data=2030-01-07');
    const card = await screen.findByRole('region', { name: 'Recurso' });
    expect(await within(card).findByText('Sala')).toBeInTheDocument();
    // A semana seguinte não responde: a tela não pode esvaziar.
    server.use(
      http.get('/api/resources/s1/agenda', async () => {
        await delay('infinite');
        return HttpResponse.json(agenda);
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Próximo período' }));

    expect(within(card).getByText('Sala')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sala Aurora');
    expect(screen.queryByText('Carregando…')).not.toBeInTheDocument();
  });
});
