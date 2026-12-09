/** `joana@empresa.com` → `jo***@empresa.com` (RF82, RNF30). */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@');
  if (at < 1) return '***';
  const visible = email.slice(0, Math.min(2, at));
  return `${visible}***${email.slice(at)}`;
}

// Aceita acento e os símbolos válidos antes do `@`. `/`, `=` e `?` ficam de fora para a máscara
// não engolir o caminho ou o nome do parâmetro que vem antes do e-mail.
const LOCAL = String.raw`[\p{L}\p{M}\p{N}._%+\-'!#$&*~^|{}\x60]+`;
const LABEL = String.raw`[\p{L}\p{M}\p{N}_\-]+`;
const EMAIL = new RegExp(`${LOCAL}@${LABEL}(?:\\.${LABEL})*`, 'gu');

/** Mascara todo e-mail que aparecer num texto livre, como a mensagem de um erro técnico. */
export function maskEmailsIn(text: string): string {
  return text.replace(EMAIL, maskEmail);
}

/** RF82: só o administrador e a própria pessoa veem o e-mail inteiro. */
export function emailFor(
  viewer: { id: string; role: string },
  person: { id: string; email: string },
): string {
  return viewer.role === 'admin' || viewer.id === person.id
    ? person.email
    : maskEmail(person.email);
}
