import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { mailpitURL } from '../playwright.config';
import type { Account } from './accounts';

export async function signIn(page: Page, { email, password }: Account): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill(password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: /Olá/ })).toBeVisible();
}

export const open = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name }).click();

export const invitationLink = (request: APIRequestContext, email: string) =>
  emailLink(request, email, /\/convite\/[\w-]+/);

/** Link do e-mail mais recente enviado ao endereço, lido no Mailpit. */
export async function emailLink(
  request: APIRequestContext,
  email: string,
  pattern: RegExp,
): Promise<string> {
  let link: string | undefined;
  await expect
    .poll(async () => {
      const search = await request.get(`${mailpitURL}/api/v1/search?query=to:${email}`);
      const { messages } = (await search.json()) as { messages: { ID: string }[] };
      if (!messages[0]) return undefined;
      const message = await request.get(`${mailpitURL}/api/v1/message/${messages[0].ID}`);
      const { Text } = (await message.json()) as { Text: string };
      link = pattern.exec(Text)?.[0];
      return link;
    })
    .toBeTruthy();
  return String(link);
}
