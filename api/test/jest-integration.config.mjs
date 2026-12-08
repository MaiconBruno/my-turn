// Integração (ADR 0009): Postgres real do Docker, em test/integration/. A partir da fase 2.
import { base } from '../jest.config.mjs';

/** @type {import('jest').Config} */
export default {
  ...base,
  rootDir: '..',
  roots: ['<rootDir>/test/integration'],
  // Cada suíte cria um banco e aplica as migrações.
  testTimeout: 30000,
  testRegex: '.*\\.spec\\.ts$',
};
