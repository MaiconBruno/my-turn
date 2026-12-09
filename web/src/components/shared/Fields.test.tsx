import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Field } from './Field';
import { FieldInput } from './FieldInput';
import { SelectField } from './SelectField';
import { Textarea } from './Textarea';

const OPTIONS = [
  { value: 'a', label: 'Equipe A' },
  { value: 'b', label: 'Equipe B' },
];

describe('campos de formulário (ADR 0017, RNF34)', () => {
  it('RNF34: o campo não tem borda e usa o fundo do campo', () => {
    render(<Field id="nome" label="Nome" />);
    const input = screen.getByLabelText('Nome');
    expect(input).toHaveClass('border-0', 'bg-field', 'rounded-sm', 'shadow-(--shadow-card)');
    // A sombra do Shadcn (`shadow-xs`) não pode sobrar: ela venceria a de cartão no CSS.
    expect(input).not.toHaveClass('shadow-xs');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('RNF32: o erro liga a mensagem ao campo e marca aria-invalid', () => {
    render(<Field id="nome" label="Nome" error="Informe o nome." hint={<span>?</span>} />);
    const input = screen.getByLabelText('Nome');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Informe o nome.');
  });

  it('o campo aceita digitação e fica desligado', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Field id="a" label="Ativo" />
        <Field id="b" label="Desligado" disabled />
      </>,
    );
    await user.type(screen.getByLabelText('Ativo'), 'oi');
    expect(screen.getByLabelText('Ativo')).toHaveValue('oi');
    expect(screen.getByLabelText('Desligado')).toBeDisabled();
  });

  it('FieldInput usa o padrão e aceita classe extra', () => {
    render(<FieldInput aria-label="Hora" className="w-32" />);
    expect(screen.getByLabelText('Hora')).toHaveClass('bg-field', 'border-0', 'w-32');
  });

  it('SelectField segue o padrão, escolhe opção e mostra o erro', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<SelectField id="eq" label="Equipe" options={OPTIONS} />);
    const select = screen.getByLabelText('Equipe');
    expect(select).toHaveClass('border-0', 'bg-field');
    await user.selectOptions(select, 'b');
    expect(select).toHaveValue('b');
    rerender(<SelectField id="eq" label="Equipe" options={OPTIONS} error="Escolha uma equipe." />);
    expect(screen.getByLabelText('Equipe')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Equipe')).toHaveAccessibleDescription('Escolha uma equipe.');
    expect(screen.getByText('Escolha uma equipe.')).toBeInTheDocument();
  });

  it('Textarea segue o padrão, aceita texto, erro e fica desligada', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Textarea id="d" label="Descrição" />);
    const area = screen.getByLabelText('Descrição');
    expect(area).toHaveClass('border-0', 'bg-field', 'rounded-sm');
    await user.type(area, 'Sala grande');
    expect(area).toHaveValue('Sala grande');
    rerender(<Textarea id="d" label="Descrição" error="Texto longo demais." disabled />);
    expect(screen.getByLabelText('Descrição')).toHaveAccessibleDescription('Texto longo demais.');
    expect(screen.getByLabelText('Descrição')).toBeDisabled();
  });
});
