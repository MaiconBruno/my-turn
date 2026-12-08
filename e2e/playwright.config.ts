import { defineConfig, devices } from '@playwright/test';

// Ponta a ponta (ADR 0009): roda contra o ambiente do `make up`, pela mesma porta do navegador.
// A API não tem porta na máquina; o teste chega a ela pelo Nginx, em /api (arquitetura 1.1).
const webPort = process.env.WEB_PORT ?? '47080';
const mailpitPort = process.env.MAILPIT_WEB_PORT ?? '47025';

export const mailpitURL = process.env.E2E_MAILPIT_URL ?? `http://localhost:${mailpitPort}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? `http://localhost:${webPort}`,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    // Celular é tela de primeira classe (RNF14).
    { name: 'celular', use: { ...devices['Pixel 7'] } },
  ],
});
