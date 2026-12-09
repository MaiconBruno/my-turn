// Jest da API (ADR 0009): unitários em src/**/*.spec.ts, cobertura mínima de 95% nas quatro métricas.

/** @type {import('jest').Config} */
export const base = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testEnvironment: 'node',
  // Cada processo compila o programa inteiro: sem limite, um por núcleo estoura a RAM.
  maxWorkers: 4,
  workerIdleMemoryLimit: '768MB',
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        // Compila o programa inteiro (sem isolatedModules) só nos testes: assim o TypeScript sabe
        // que o tipo injetado no construtor é uma classe e não gera, no metadado do decorator,
        // um ramo `typeof X === 'undefined'` que nenhum teste alcança. Também confere os tipos.
        tsconfig: { isolatedModules: false },
        // Aviso de "módulo híbrido" do ts-jest: o build real continua com isolatedModules.
        diagnostics: { ignoreCodes: [151002] },
      },
    ],
  },
};

/** @type {import('jest').Config} */
export default {
  ...base,
  roots: ['<rootDir>/src'],
  testRegex: '.*\\.spec\\.ts$',
  // Fora da conta só o que a ADR 0009 lista. prisma/ e test/ já ficam fora por não estarem em src/.
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/main.ts',
    '!src/**/*.module.ts',
    '!src/**/*.dto.ts',
    '!src/**/types.ts',
    '!src/**/*.d.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'text-summary', 'lcov'],
  coverageThreshold: {
    global: { lines: 95, branches: 95, functions: 95, statements: 95 },
  },
};
