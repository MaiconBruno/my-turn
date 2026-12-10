import {
  expect,
  type APIRequestContext,
  type Browser,
  type Locator,
  type Page,
} from '@playwright/test';
import { mailpitURL } from '../playwright.config';
import type { Account } from './accounts';

export async function signIn(page: Page, { email, password }: Account): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill(password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: /Olá/ })).toBeVisible();
}

/** Abaixo de `lg` a navegação mora na folha do menu (AppShell), e não na sidebar fixa. */
const isCompact = (page: Page) => (page.viewportSize()?.width ?? 1280) < 1024;

async function openMenu(page: Page): Promise<void> {
  if (isCompact(page)) await page.getByRole('button', { name: 'Abrir menu' }).click();
}

export async function open(page: Page, name: string): Promise<void> {
  await openMenu(page);
  const nav = isCompact(page)
    ? page.getByRole('dialog').getByRole('navigation', { name: 'Principal' })
    : page.getByRole('navigation', { name: 'Principal' });
  await nav.getByRole('link', { name }).click();
}

/** Sair pelo botão da sidebar (desktop) ou da folha do menu (celular). */
export async function signOut(page: Page): Promise<void> {
  await openMenu(page);
  await page.getByRole('button', { name: 'Sair' }).click();
}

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

/** Aceita o convite num navegador próprio e devolve a página logada da pessoa. */
export async function acceptInvitation(
  browser: Browser,
  link: string,
  name: string,
  password: string,
): Promise<Page> {
  const context = await browser.newContext();
  const visitor = await context.newPage();
  await visitor.goto(link);
  await visitor.getByLabel('Seu nome').fill(name);
  await visitor.getByLabel('Senha', { exact: true }).fill(password);
  await visitor.getByLabel('Repita a senha').fill(password);
  await visitor.getByRole('button', { name: 'Criar conta' }).click();
  await expect(visitor.getByRole('heading', { name: `Olá, ${name}` })).toBeVisible();
  return visitor;
}

const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

/** No calendário da tela do recurso, anda até o mês e clica no dia. */
export async function pickDay(page: Page, day: string): Promise<void> {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number];
  const monthName = MONTHS[month - 1] ?? '';
  const caption = page.getByRole('status').filter({ hasText: /\d{4}/ });
  for (let step = 0; step < 24; step += 1) {
    if ((await caption.textContent())?.trim() === `${monthName} ${String(year)}`) break;
    await page.getByRole('button', { name: /próximo mês|next month/i }).click();
  }
  // `(^|\D)` evita que o 8 case com o 28.
  await page
    .getByRole('button', {
      name: new RegExp(`(^|\\D)${String(date)} de ${monthName} de ${String(year)}`),
    })
    .click();
}

/**
 * RNF35: as listas têm 10 por página e o E2E acumula dados; anda pelas páginas até o item aparecer.
 */
export async function findInPages(page: Page, list: string, item: Locator): Promise<void> {
  const nav = page.getByRole('navigation', { name: `Paginação de ${list}` });
  const next = nav.getByRole('button', { name: 'Próxima' });
  const previous = nav.getByRole('button', { name: 'Anterior' });
  const enabled = async (button: Locator) =>
    (await button.count()) > 0 && (await button.isEnabled());
  const first = page.getByRole('list', { name: list, exact: true }).getByRole('listitem').first();
  // Até a resposta chegar a tela mostra a página anterior: só segue quando a lista mudar.
  const turn = async (button: Locator) => {
    const before = (await first.textContent()) ?? '';
    await button.click();
    await expect(first).not.toHaveText(before);
  };
  await expect(async () => {
    if (!(await item.isVisible())) {
      if (await enabled(next)) await turn(next);
      else while (await enabled(previous)) await turn(previous);
    }
    await expect(item).toBeVisible({ timeout: 1000 });
  }).toPass();
}

/** UC28: o administrador escolhe a equipe na lista para ver e editar o detalhe. */
export async function selectTeam(page: Page, team: string): Promise<void> {
  const item = page
    .getByRole('list', { name: 'Equipes', exact: true })
    .getByText(team, { exact: true });
  await findInPages(page, 'Equipes', item);
  await item.click();
  await expect(page.getByRole('region', { name: team })).toBeVisible();
}
