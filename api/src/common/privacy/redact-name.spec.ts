import { redactor } from './redact-name';

const GONE = 'Usuário removido';
const eva = redactor({ name: 'Eva Souza', email: 'eva@falqon.test' }, GONE);

describe('redactor', () => {
  it('RF81: troca nome e e-mail com qualquer caixa e espaçamento', () => {
    expect(eva('Pedido de eva  souza (EVA@falqon.test).')).toBe(`Pedido de ${GONE} (${GONE}).`);
    expect(eva('Eva\nSouza.')).toBe(`${GONE}.`);
  });

  it('RF81: não corta outra palavra nem o e-mail de outra pessoa', () => {
    expect(eva('Eva Souzaneto e maria.eva@falqon.test')).toBe(
      'Eva Souzaneto e maria.eva@falqon.test',
    );
    const ana = redactor({ name: 'Ana' }, GONE);
    expect(ana('Mariana, Anapolis e ana@falqon.test')).toBe('Mariana, Anapolis e ana@falqon.test');
    expect(ana('Ana pediu')).toBe(`${GONE} pediu`);
  });

  it('RF81: nome de uma palavra só vale com a mesma caixa', () => {
    const rosa = redactor({ name: 'Rosa' }, GONE);

    expect(rosa('Rosa pediu a sala rosa')).toBe(`${GONE} pediu a sala rosa`);
  });
});
