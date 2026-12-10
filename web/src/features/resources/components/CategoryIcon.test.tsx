import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Category } from '../types';
import { CategoryIcon } from './CategoryIcon';

describe('ícone da categoria', () => {
  it.each<Category>(['room', 'workstation', 'vehicle', 'equipment'])(
    'RNF33: %s usa o mesmo bloco de ícone, escondido do leitor de tela',
    (category) => {
      const { container } = render(<CategoryIcon category={category} />);

      const tile = container.querySelector('span');
      expect(tile).toHaveAttribute('aria-hidden', 'true');
      expect(tile).toHaveClass('size-10', 'text-primary');
      expect(tile?.querySelector('svg')).toBeInTheDocument();
    },
  );
});
