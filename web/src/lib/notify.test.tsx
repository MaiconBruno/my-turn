import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Toaster } from '@/components/shared/Toaster';
import { notifySuccess } from './notify';

describe('R.7: toast de sucesso (ADR 0015)', () => {
  it('mostra a mensagem de sucesso no Toaster', async () => {
    render(<Toaster />);
    notifySuccess('Nome salvo.');
    expect(await screen.findByText('Nome salvo.')).toBeInTheDocument();
  });
});
