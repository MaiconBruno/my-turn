/** Contas criadas pelo global-setup, uma por projeto do Playwright (desktop e celular). */
export interface Account {
  email: string;
  password: string;
}

export function accountFor(
  project: string,
  kind: 'e2e' | 'e2e-admin' | 'e2e-alvo' = 'e2e',
): Account {
  const run = process.env.E2E_RUN_ID;
  const password = process.env.E2E_PASSWORD;
  if (!run || !password) throw new Error('O global-setup não rodou.');
  return { email: `${kind}.${project}.${run}@falqon.test`, password };
}
