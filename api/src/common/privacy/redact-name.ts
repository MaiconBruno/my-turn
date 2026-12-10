const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Vizinhos que fariam do trecho parte de outra palavra ou de outro e-mail.
const BEFORE = String.raw`(?<![\p{L}\p{N}@._-])`;
const AFTER = String.raw`(?![\p{L}\p{N}@_-]|\.[\p{L}\p{N}])`;

/**
 * RF81: troca o nome e o e-mail de uma pessoa num texto, sem cortar outra palavra nem o e-mail de
 * outra pessoa. Nome composto vale com qualquer caixa e espaçamento; nome de uma palavra só vale
 * com a mesma caixa, para "Rosa" não apagar "sala rosa".
 */
export function redactor(person: { name: string; email?: string }, placeholder: string) {
  const words = person.name.trim().split(/\s+/);
  const name = new RegExp(
    `${BEFORE}${words.map(escape).join(String.raw`\s+`)}${AFTER}`,
    words.length > 1 ? 'giu' : 'gu',
  );
  const email = person.email
    ? new RegExp(`${BEFORE}${escape(person.email)}${AFTER}`, 'giu')
    : undefined;
  return (text: string): string =>
    (email ? text.replace(email, placeholder) : text).replace(name, placeholder);
}
