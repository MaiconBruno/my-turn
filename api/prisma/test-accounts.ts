// Contas de teste do ambiente de desenvolvimento. Criadas por `make seed-dev` e exibidas por
// `make get-account TESTING=<papel>`. O administrador de teste é o único admin do seed principal.
export const TEST_ACCOUNTS = {
  manager: { name: 'Ricardo Menezes', email: 'gerente.teste@falqon.test' },
  collaborator: { name: 'Lívia Tavares', email: 'colaborador.teste@falqon.test' },
} as const;

export const TEST_ROLES = ['admin', 'manager', 'collaborator'] as const;

export type TestRole = (typeof TEST_ROLES)[number];
