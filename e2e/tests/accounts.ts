/** Contas criadas pelo global-setup, uma por projeto do Playwright (desktop e celular). */
export interface Account {
  email: string;
  password: string;
}

export function accountFor(project: string): Account {
  const run = process.env.E2E_RUN_ID;
  const password = process.env.E2E_PASSWORD;
  if (!run || !password) throw new Error('O global-setup não rodou.');
  return { email: `e2e.${project}.${run}@falqon.test`, password };
}
