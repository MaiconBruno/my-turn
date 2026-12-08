import { compare, hash } from 'bcrypt';
import { BusinessRuleError } from '../../common/errors/business-rule.error';

const BCRYPT_ROUNDS = 12;

/** RF78: no mínimo 8 caracteres, com letra e número. */
export function assertStrongPassword(password: string): void {
  if (password.length < 8 || !/\p{L}/u.test(password) || !/\d/.test(password)) {
    throw new BusinessRuleError('WEAK_PASSWORD');
  }
}

export const hashPassword = (password: string): Promise<string> => hash(password, BCRYPT_ROUNDS);

export const verifyPassword = (password: string, passwordHash: string): Promise<boolean> =>
  compare(password, passwordHash);
