// Cobertura da API sobre unitários + integração (ADR 0009). Precisa do Postgres no ar.
import unit from '../jest.config.mjs';

/** @type {import('jest').Config} */
export default {
  ...unit,
  rootDir: '..',
  roots: ['<rootDir>/src', '<rootDir>/test/integration'],
  // Cada suíte de integração cria um banco e aplica as migrações.
  testTimeout: 30000,
};
