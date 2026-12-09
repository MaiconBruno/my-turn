import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BlockedNotice } from './BlockedNotice';

describe('BlockedNotice', () => {
  it('RF80: avisa que a conta está bloqueada para novas reservas', () => {
    render(<BlockedNotice />);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Sua conta está bloqueada para novas reservas.',
    );
  });
});
