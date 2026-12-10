import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CategoryIcon } from './CategoryIcon';

describe('ícone da categoria', () => {
  it('RF88: equipamento é a caixa de brinquedos, escondida do leitor de tela', () => {
    const { container } = render(<CategoryIcon category="equipment" />);

    const box = container.querySelector('[data-icon="toy-box"]');
    expect(box).toHaveAttribute('aria-hidden', 'true');
  });

  it('RF89: as outras categorias seguem com o ícone de linha', () => {
    const { container } = render(<CategoryIcon category="vehicle" />);

    expect(container.querySelector('[data-icon="toy-box"]')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });
});
