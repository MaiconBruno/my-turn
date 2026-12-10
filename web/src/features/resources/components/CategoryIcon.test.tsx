import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Category } from '../types';
import { CategoryIcon } from './CategoryIcon';

describe('ícone da categoria', () => {
  it.each<Category>(['room', 'workstation', 'vehicle', 'equipment'])(
    'RF16: %s usa o desenho 3D da categoria, escondido do leitor de tela',
    (category) => {
      const { container } = render(<CategoryIcon category={category} />);

      const tile = container.querySelector('span');
      expect(tile).toHaveAttribute('aria-hidden', 'true');
      expect(tile).toHaveClass('w-20');
      expect(tile?.querySelector('svg')).toHaveAttribute('data-category', category);
    },
  );

  it('RF16: nos cartões de categoria o desenho é maior', () => {
    const { container } = render(<CategoryIcon category="room" large />);

    expect(container.querySelector('span')).toHaveClass('w-40');
  });
});
