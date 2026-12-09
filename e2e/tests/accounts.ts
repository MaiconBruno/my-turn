/** Contas criadas pelo global-setup, uma por projeto do Playwright (desktop e celular). */
export interface Account {
  email: string;
  password: string;
}

export function accountFor(project: string, kind: 'e2e' | 'e2e-alvo' = 'e2e'): Account {
  return account(`${kind}.${project}`);
}

/** O administrador é um só (RF07): os dois projetos entram com a mesma conta. */
export function adminAccount(): Account {
  return account('e2e-admin');
}

function account(prefix: string): Account {
  const run = process.env.E2E_RUN_ID;
  const password = process.env.E2E_PASSWORD;
  if (!run || !password) throw new Error('O global-setup não rodou.');
  return { email: `${prefix}.${run}@falqon.test`, password };
}
