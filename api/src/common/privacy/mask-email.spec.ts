import { maskEmail, maskEmailsIn } from './mask-email';

describe('máscara de e-mail', () => {
  it.each([
    ['joana@empresa.com', 'jo***@empresa.com'],
    ['j@empresa.com', 'j***@empresa.com'],
    ['sem-arroba', '***'],
  ])('RF82: %s vira %s', (email, masked) => {
    expect(maskEmail(email)).toBe(masked);
  });

  it('RNF30: mascara todos os e-mails de um texto', () => {
    expect(maskEmailsIn('de ana@a.com para bia@b.com.')).toBe('de an***@a.com para bi***@b.com.');
  });
});
