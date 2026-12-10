import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pager } from './Pager';

const data = { total: 25, pageSize: 10 };

describe('paginador', () => {
  it('RNF35: anda uma página para cada lado', async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();
    render(<Pager label="Itens" page={2} data={data} onPageChange={onPageChange} />);

    expect(screen.getByText('Página 2 de 3')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Anterior' }));
    await user.click(screen.getByRole('button', { name: 'Próxima' }));
    expect(onPageChange.mock.calls).toEqual([[1], [3]]);
  });

  it('RNF35: some com uma página só e enquanto carrega', () => {
    const { rerender } = render(
      <Pager label="Itens" page={1} data={{ total: 10, pageSize: 10 }} onPageChange={vi.fn()} />,
    );
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    rerender(<Pager label="Itens" page={4} data={undefined} onPageChange={vi.fn()} />);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('RNF35: página que deixou de existir volta para a última', () => {
    const onPageChange = vi.fn();
    render(
      <Pager
        label="Itens"
        page={3}
        data={{ total: 20, pageSize: 10 }}
        onPageChange={onPageChange}
      />,
    );

    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
