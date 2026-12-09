import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BENTO_PADDING, BentoCard } from './BentoCard';
import { BentoGrid } from './BentoGrid';

describe('grade bento (RNF14: layout responsivo)', () => {
  it('RNF14: o cartão tem nome acessível pelo título e aparece como região', () => {
    render(
      <BentoGrid>
        <BentoCard title="Próximas reservas">
          <p>Sala 1 às 14h</p>
        </BentoCard>
      </BentoGrid>,
    );

    const region = screen.getByRole('region', { name: 'Próximas reservas' });
    expect(region).toHaveTextContent('Sala 1 às 14h');
  });

  it('RNF14: cada tamanho do cartão vira a classe de colunas e linhas correspondente', () => {
    const { container } = render(
      <BentoGrid>
        <BentoCard title="Pequeno">x</BentoCard>
        <BentoCard title="Largo" span="wide">
          x
        </BentoCard>
        <BentoCard title="Alto" span="tall">
          x
        </BentoCard>
        <BentoCard title="Destaque" span="lg">
          x
        </BentoCard>
      </BentoGrid>,
    );

    const spans = Array.from(container.querySelectorAll('[data-slot="bento-card"]')).map((el) =>
      el.getAttribute('data-span'),
    );
    expect(spans).toEqual(['sm', 'wide', 'tall', 'lg']);
    expect(screen.getByRole('region', { name: 'Largo' }).className).toContain('sm:col-span-2');
    expect(screen.getByRole('region', { name: 'Alto' }).className).toContain('lg:row-span-2');
    expect(screen.getByRole('region', { name: 'Destaque' }).className).toContain('sm:col-span-2');
    expect(screen.getByRole('region', { name: 'Destaque' }).className).toContain('lg:row-span-2');
    expect(screen.getByRole('region', { name: 'Pequeno' }).className).not.toContain('col-span');
  });

  it('RNF14: a ação do cabeçalho aparece ao lado do título e é clicável por nome', () => {
    render(
      <BentoCard title="Pendências" action={<a href="/pendencias">Ver todas</a>}>
        x
      </BentoCard>,
    );

    expect(screen.getByRole('link', { name: 'Ver todas' })).toHaveAttribute('href', '/pendencias');
  });

  it('RNF14: sem ação, o cabeçalho não renderiza bloco de ação', () => {
    const { container } = render(<BentoCard title="Notificações">x</BentoCard>);

    expect(container.querySelector('[data-slot="card-action"]')).toBeNull();
  });

  it('RNF14: repassa classe extra ao cartão', () => {
    render(
      <BentoCard title="Atalhos" className="bg-muted">
        x
      </BentoCard>,
    );

    expect(screen.getByRole('region', { name: 'Atalhos' })).toHaveClass('bg-muted');
  });

  it('RNF14: o título do cartão é um heading de nível 2, para leitor de tela e navegação por títulos', () => {
    render(<BentoCard title="Notificações">x</BentoCard>);

    expect(screen.getByRole('heading', { level: 2, name: 'Notificações' })).toBeInTheDocument();
  });

  it('RNF14: cartão sem borda, com sombra de camada e cantos levemente arredondados', () => {
    render(<BentoCard title="Limpo">x</BentoCard>);

    const region = screen.getByRole('region', { name: 'Limpo' });
    expect(region).toHaveClass('border-0', 'shadow-card', 'rounded-lg');
  });

  it('RNF14: cada superfície aplica a sua classe e a padrão é o cartão branco', () => {
    render(
      <>
        <BentoCard title="Padrão">x</BentoCard>
        <BentoCard title="Apagado" surface="muted">
          x
        </BentoCard>
        <BentoCard title="Destaque" surface="highlight">
          x
        </BentoCard>
        <BentoCard title="Vazado" surface="transparent">
          x
        </BentoCard>
      </>,
    );

    expect(screen.getByRole('region', { name: 'Padrão' })).toHaveAttribute(
      'data-surface',
      'default',
    );
    expect(screen.getByRole('region', { name: 'Padrão' })).toHaveClass('bg-card', 'shadow-card');
    expect(screen.getByRole('region', { name: 'Apagado' })).toHaveClass('bg-muted');
    expect(screen.getByRole('region', { name: 'Destaque' })).toHaveClass('bg-gradient-to-br');
    expect(screen.getByRole('region', { name: 'Vazado' })).toHaveClass('bg-transparent');
  });

  it('RNF14: o respiro interno é o mesmo padrão em todo cartão', () => {
    const { container } = render(<BentoCard title="Respiro">x</BentoCard>);

    const padded = container.querySelector(`[data-slot="bento-card"] > div`);
    expect(padded).toHaveClass(...BENTO_PADDING.split(' '));
  });
});
