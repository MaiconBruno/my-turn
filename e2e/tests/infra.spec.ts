import { expect, test } from '@playwright/test';
import { mailpitURL } from '../playwright.config';

// Testes de fumaça do ambiente do compose: provam que web, Nginx, API e Mailpit conversam.
// Os testes de caso de uso (um por UC feito, com o UC no nome) chegam a partir da fase 3.

test('infra: a página inicial abre pelo Nginx', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Falqon My Turn' })).toBeVisible();
});

test('infra: rota da SPA aberta direto cai no index.html e no router', async ({ page }) => {
  const response = await page.goto('/rota-que-nao-existe');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
});

test('infra: o Nginx repassa /api para a API, com request_id (RNF29)', async ({ request }) => {
  const response = await request.get('/api/health');

  expect(response.ok()).toBe(true);
  expect(await response.json()).toEqual({ status: 'ok' });
  expect(response.headers()['x-request-id']).toMatch(/^[\w-]{8,128}$/);
});

test('infra: a caixa de entrada do Mailpit está no ar (RNF25)', async ({ request }) => {
  const response = await request.get(`${mailpitURL}/api/v1/info`);

  expect(response.ok()).toBe(true);
});
