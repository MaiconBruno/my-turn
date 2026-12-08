/** `joana@empresa.com` → `jo***@empresa.com` (RF82, RNF30). */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@');
  if (at < 1) return '***';
  const visible = email.slice(0, Math.min(2, at));
  return `${visible}***${email.slice(at)}`;
}

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)*/g;

/** Mascara todo e-mail que aparecer num texto livre, como a mensagem de um erro técnico. */
export function maskEmailsIn(text: string): string {
  return text.replace(EMAIL, maskEmail);
}
