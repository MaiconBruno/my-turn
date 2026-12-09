import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Testes do front (ADR 0009): Vitest + React Testing Library + MSW, cobertura mínima de 95%.
// O routeTree.gen.ts é gerado antes, pelo `tsr generate` dos scripts de teste.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    // Sem limite, um processo por núcleo estoura a RAM.
    maxWorkers: 4,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // Fora da conta só o que a ADR 0009 lista.
      exclude: [
        'src/components/ui/**',
        'src/routeTree.gen.ts',
        'src/test/**',
        'src/**/*.test.{ts,tsx}',
        'src/**/types.ts',
        'src/**/*.d.ts',
      ],
      reporter: ['text', 'text-summary', 'lcov'],
      thresholds: { lines: 95, branches: 95, functions: 95, statements: 95 },
    },
  },
});
