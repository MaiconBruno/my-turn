import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeApi, impact, refuse, writesOf } from '@/test/admin';
import { renderRoute } from '@/test/render';

const resource = (id: string, name: string, extra: object) => ({
  id,
  name,
  description: null,
  category: 'room',
  isActive: true,
  location: null,
  capacity: null,
  plate: null,
  model: null,
  quantity: null,
  bookingMode: 'hourly',
  ...extra,
});
const resources = [
  resource('r1', 'Sala Aurora', { location: '2º andar', capacity: 8 }),
  resource('r2', 'Projetor', { category: 'equipment', quantity: 3, isActive: false }),
];
const reads = { '/resources': resources, '/resources/r1/deactivate-preview': impact };

type User = Awaited<ReturnType<typeof renderRoute>>['user'];
/** Abre o cartão de uma categoria. */
const openCategory = async (user: User, label: string) =>
  user.click(await screen.findByRole('button', { name: new RegExp(`^${label}:`) }));
const back = (user: User) =>
  user.click(screen.getByRole('button', { name: '‹ Voltar às categorias' }));

describe('tela de recursos', () => {
  it('RF16: pede os campos da categoria e envia só eles', async () => {
    const calls = fakeApi(reads);
    const { user } = await renderRoute('/recursos');
    const submit = await screen.findByRole('button', { name: 'Cadastrar recurso' });

    await user.click(submit);
    expect(await screen.findByText('Informe o nome.')).toBeInTheDocument();
    expect(screen.getByText('Campo obrigatório.')).toBeInTheDocument();
    expect(screen.getByText('Informe um número a partir de 1.')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Categoria'), 'equipment');
    await user.type(screen.getByLabelText('Nome'), 'Câmera');
    await user.type(screen.getByLabelText('Quantidade de unidades'), '2');
    await user.selectOptions(screen.getByLabelText('Modo de reserva'), 'daily');
    await user.click(submit);

    await waitFor(() => {
      expect(writesOf(calls)).toEqual([
        {
          method: 'POST',
          path: '/resources',
          body: {
            category: 'equipment',
            name: 'Câmera',
            description: '',
            quantity: 2,
            bookingMode: 'daily',
          },
        },
      ]);
    });
  });

  it('RF16: o ícone do cadastro acompanha a categoria escolhida', async () => {
    fakeApi(reads);
    const { user, container } = await renderRoute('/recursos');
    const icon = () => container.querySelector('form [data-category]');

    const category = await screen.findByLabelText('Categoria');
    expect(icon()).toHaveAttribute('data-category', 'room');
    await user.selectOptions(category, 'vehicle');

    expect(icon()).toHaveAttribute('data-category', 'vehicle');
  });

  it('RF69: editar mostra o impacto antes de salvar', async () => {
    const calls = fakeApi(reads, {
      'POST /resources/r1/update-preview': () => Response.json(impact),
    });
    const { user } = await renderRoute('/recursos');
    await openCategory(user, 'Salas');
    await user.click(await screen.findByRole('button', { name: 'Editar Sala Aurora' }));
    expect(screen.getByLabelText('Categoria')).toBeDisabled();
    const capacity = screen.getByLabelText('Capacidade');
    await user.clear(capacity);
    await user.type(capacity, '2');
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    const dialog = within(await screen.findByRole('alertdialog', { name: 'Salvar Sala Aurora?' }));
    await dialog.findByRole('list', { name: 'Reservas afetadas' });
    await user.click(dialog.getByRole('button', { name: 'Confirmar' }));

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    expect(writesOf(calls)[1]).toMatchObject({
      method: 'PATCH',
      path: '/resources/r1',
      body: { capacity: 2, location: '2º andar', confirmImpact: true },
    });
    expect(screen.getByRole('button', { name: 'Cadastrar recurso' })).toBeInTheDocument();
  });

  it('RF87: salvar a mesa compartilhada envia o total de lugares', async () => {
    const table = resource('r3', 'Mesa coletiva', {
      category: 'workstation',
      occupancyMode: 'shared_seats',
      location: '1º andar',
      capacity: 4,
    });
    const calls = fakeApi(
      { '/resources': [table] },
      { 'POST /resources/r3/update-preview': () => Response.json([]) },
    );
    const { user } = await renderRoute('/recursos');
    await openCategory(user, 'Estações de trabalho');
    await user.click(await screen.findByRole('button', { name: 'Editar Mesa coletiva' }));
    expect(screen.getByLabelText('Lugares')).toHaveValue('4');
    expect(screen.getByLabelText('Tipo de estação')).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    await waitFor(() => {
      expect(writesOf(calls)[0]).toMatchObject({
        path: '/resources/r3/update-preview',
        body: { location: '1º andar', capacity: 4 },
      });
    });
  });

  it('RF87: cria a mesa compartilhada, com pelo menos 2 lugares', async () => {
    const calls = fakeApi(reads);
    const { user } = await renderRoute('/recursos');
    await user.selectOptions(await screen.findByLabelText('Categoria'), 'workstation');
    await user.selectOptions(screen.getByLabelText('Tipo de estação'), 'shared_table');
    await user.type(screen.getByLabelText('Nome'), 'Mesa coletiva');
    await user.type(screen.getByLabelText('Localização'), '1º andar');
    await user.type(screen.getByLabelText('Lugares'), '1');
    await user.click(screen.getByRole('button', { name: 'Cadastrar recurso' }));
    expect(await screen.findByText('Informe um número a partir de 2.')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Lugares'));
    await user.type(screen.getByLabelText('Lugares'), '4');
    await user.click(screen.getByRole('button', { name: 'Cadastrar recurso' }));

    await waitFor(() => {
      expect(writesOf(calls)[0]?.body).toEqual({
        category: 'workstation',
        name: 'Mesa coletiva',
        description: '',
        location: '1º andar',
        capacity: 4,
        layout: 'shared_table',
      });
    });
  });

  it('permite desistir da edição', async () => {
    fakeApi(reads);
    const { user } = await renderRoute('/recursos');
    await openCategory(user, 'Equipamentos');
    await user.click(await screen.findByRole('button', { name: 'Editar Projetor' }));

    await user.click(screen.getByRole('button', { name: 'Cancelar edição' }));

    expect(screen.getByRole('button', { name: 'Cadastrar recurso' })).toBeInTheDocument();
  });

  it('UC11, UC30: inativa com prévia e reativa direto', async () => {
    const calls = fakeApi(reads);
    const { user } = await renderRoute('/recursos');
    await openCategory(user, 'Salas');
    await user.click(await screen.findByRole('button', { name: 'Inativar Sala Aurora' }));
    const dialog = within(await screen.findByRole('alertdialog'));
    await dialog.findByRole('list', { name: 'Reservas afetadas' });
    await user.click(dialog.getByRole('button', { name: 'Confirmar' }));
    await back(user);
    await openCategory(user, 'Equipamentos');
    await user.click(await screen.findByRole('button', { name: 'Reativar Projetor' }));

    await waitFor(() => {
      expect(writesOf(calls).map((c) => c.path)).toEqual([
        '/resources/r1/deactivate',
        '/resources/r2/reactivate',
      ]);
    });
  });

  it('RF18: a recusa aparece na confirmação', async () => {
    fakeApi(reads, {
      'POST /resources/r1/deactivate': () => refuse('RESOURCE_ALREADY_INACTIVE', 409),
    });
    const { user } = await renderRoute('/recursos');
    await openCategory(user, 'Salas');
    await user.click(await screen.findByRole('button', { name: 'Inativar Sala Aurora' }));
    const dialog = within(await screen.findByRole('alertdialog'));
    await dialog.findByRole('list', { name: 'Reservas afetadas' });
    await user.click(dialog.getByRole('button', { name: 'Confirmar' }));

    expect(await dialog.findByRole('alert')).toHaveTextContent('já está inativo');
    await user.click(dialog.getByRole('button', { name: 'Voltar' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('RF21: a categoria aberta fica na URL; categoria inválida é ignorada', async () => {
    const calls = fakeApi(reads);
    const { user, router } = await renderRoute('/recursos?categoria=qualquer');

    await openCategory(user, 'Salas');
    await waitFor(() => {
      expect(calls.map((c) => c.path)).toContain('/resources?category=room&page=1');
    });
    expect(router.state.location.search).toEqual({ categoria: 'room' });
    await back(user);
    await waitFor(() => {
      expect(router.state.location.search).toEqual({});
    });
  });

  it('RF69: mexer no formulário fecha a confirmação, para não salvar o valor antigo', async () => {
    fakeApi(reads, { 'POST /resources/r1/update-preview': () => Response.json(impact) });
    const { user } = await renderRoute('/recursos');
    await openCategory(user, 'Salas');
    await user.click(await screen.findByRole('button', { name: 'Editar Sala Aurora' }));
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));
    await screen.findByRole('alertdialog');

    await user.type(screen.getByLabelText('Capacidade'), '0');

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});
