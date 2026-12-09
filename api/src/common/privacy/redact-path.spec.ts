import { redactPath } from './redact-path';

describe('redactPath', () => {
  it('RNF04: esconde o token do convite e mantém o resto do caminho', () => {
    expect(redactPath('/api/invitation-links/abc_-123/accept')).toBe(
      '/api/invitation-links/:token/accept',
    );
    expect(redactPath('/api/Invitation-Links/abc')).toBe('/api/Invitation-Links/:token');
    expect(redactPath('/api/invitations/1/resend')).toBe('/api/invitations/1/resend');
  });
});
