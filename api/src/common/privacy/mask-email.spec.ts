import { emailFor, maskEmail, maskEmailsIn } from './mask-email';

describe('máscara de e-mail', () => {
  it.each([
    ['joana@empresa.com', 'jo***@empresa.com'],
    ['j@empresa.com', 'j***@empresa.com'],
    ['sem-arroba', '***'],
  ])('RF82: %s vira %s', (email, masked) => {
    expect(maskEmail(email)).toBe(masked);
  });

  it.each([
    ['josé@empresa.com', 'jo***@empresa.com'],
    ['joão@empresa.com', 'jo***@empresa.com'],
    ['ana.conceição@ação.com.br', 'an***@ação.com.br'],
    ['jose\u0301@empresa.com', 'jo***@empresa.com'],
    ["d'avila@empresa.com", "d'***@empresa.com"],
    ['ana#silva@empresa.com', 'an***@empresa.com'],
  ])('RNF30: no texto livre, %s vira %s', (email, masked) => {
    expect(maskEmailsIn(`falha de ${email}.`)).toBe(`falha de ${masked}.`);
  });

  it('RNF30: preserva o que vem antes do e-mail em URL e em JSON', () => {
    expect(maskEmailsIn('/users/joão@a.com?email=joão@a.com')).toBe(
      '/users/jo***@a.com?email=jo***@a.com',
    );
    expect(maskEmailsIn(JSON.stringify({ a: 'joão@a.com' }))).toBe('{"a":"jo***@a.com"}');
  });

  it('RNF30: mascara todos os e-mails de um texto', () => {
    expect(maskEmailsIn('de ana@a.com para bia@b.com.')).toBe('de an***@a.com para bi***@b.com.');
  });
});

describe('e-mail conforme quem vê', () => {
  const person = { id: 'p', email: 'joana@empresa.com' };

  it.each([
    [{ id: 'a', role: 'admin' }, 'joana@empresa.com'],
    [{ id: 'p', role: 'manager' }, 'joana@empresa.com'],
    [{ id: 'g', role: 'manager' }, 'jo***@empresa.com'],
  ])('RF82: para %o é %s', (viewer, seen) => {
    expect(emailFor(viewer, person)).toBe(seen);
  });
});
