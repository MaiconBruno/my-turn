import { hash } from 'bcrypt';

const BCRYPT_ROUNDS = 12;

export function requireEnv(env: NodeJS.ProcessEnv, name: string): string {
  const value = env[name]?.trim();
  if (!value) {
    throw new Error(`Variável de ambiente ${name} não definida.`);
  }
  return value;
}

/**
 * Lê a senha do ambiente (RNF23) e devolve só o hash (RNF01). A regra de força não vale aqui:
 * a senha do admin é provisória e a troca obrigatória (RF47) é quem a aplica.
 */
export async function hashPasswordFromEnv(env: NodeJS.ProcessEnv, name: string): Promise<string> {
  requireEnv(env, name); // só recusa a ausente ou em branco: o hash é do valor como veio
  return hash(env[name] as string, BCRYPT_ROUNDS);
}
