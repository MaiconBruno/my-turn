import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { mailpitURL } from '../playwright.config';
import { accountFor, type Account } from './accounts';

/** Primeiro acesso: entra e troca a senha obrigatória. */
async function signInForTheFirstTime(page: Page, { email, password }: Account): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill(password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByLabel('Nova senha', { exact: true }).fill(`${password}-nova`);
  await page.getByLabel('Repita a nova senha').fill(`${password}-nova`);
  await page.getByRole('button', { name: 'Salvar senha' }).click();
  await expect(page.getByRole('heading', { name: /Olá/ })).toBeVisible();
}

const open = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name }).click();

async function invitationLink(request: APIRequestContext, email: string): Promise<string> {
  let link: string | undefined;
  await expect
    .poll(async () => {
      const search = await request.get(`${mailpitURL}/api/v1/search?query=to:${email}`);
      const { messages } = (await search.json()) as { messages: { ID: string }[] };
      if (!messages[0]) return undefined;
      const message = await request.get(`${mailpitURL}/api/v1/message/${messages[0].ID}`);
      const { Text } = (await message.json()) as { Text: string };
      link = /\/convite\/[\w-]+/.exec(Text)?.[0];
      return link;
    })
    .toBeTruthy();
  return String(link);
}

test('UC02, UC03, UC05, UC10, UC11, UC12, UC23, UC25, UC30, UC34: o admin monta o ambiente pelo painel', async ({
  page,
  browser,
  request,
}, testInfo) => {
  const admin = accountFor(testInfo.project.name, 'e2e-admin');
  const suffix = `${testInfo.project.name} ${String(process.env.E2E_RUN_ID)}`;
  const guest = `convidado.${testInfo.project.name}.${String(process.env.E2E_RUN_ID)}@falqon.test`;
  await signInForTheFirstTime(page, admin);

  await test.step('UC02: convida um gerente', async () => {
    await open(page, 'Usuários');
    await page.getByLabel('E-mail do convidado').fill(guest);
    await page.getByLabel('Nível', { exact: true }).selectOption('manager');
    await page.getByRole('button', { name: 'Enviar convite' }).click();
    await expect(page.getByRole('status')).toHaveText('Convite enviado.');
  });

  await test.step('UC03: o convidado cria a conta pelo link do e-mail', async () => {
    const context = await browser.newContext();
    const visitor = await context.newPage();
    await visitor.goto(await invitationLink(request, guest));
    await visitor.getByLabel('Seu nome').fill(`Gerente ${suffix}`);
    await visitor.getByLabel('Senha', { exact: true }).fill(admin.password);
    await visitor.getByLabel('Repita a senha').fill(admin.password);
    await visitor.getByRole('button', { name: 'Criar conta' }).click();
    await expect(visitor.getByRole('heading', { name: /Olá, Gerente/ })).toBeVisible();
    await context.close();
  });

  await test.step('UC25: cria a equipe do novo gerente', async () => {
    await open(page, 'Equipes');
    await page.getByLabel('Nome da equipe').fill(`Equipe ${suffix}`);
    await page.getByLabel('Gerente', { exact: true }).selectOption({ label: `Gerente ${suffix}` });
    await page.getByRole('button', { name: 'Criar equipe' }).click();
    await expect(page.getByRole('region', { name: `Equipe ${suffix}` })).toBeVisible();
  });

  await test.step('UC10, UC11, UC30: cadastra, inativa e reativa um recurso', async () => {
    await open(page, 'Recursos');
    await page.getByLabel('Nome', { exact: true }).fill(`Sala ${suffix}`);
    await page.getByLabel('Localização').fill('1º andar');
    await page.getByLabel('Capacidade').fill('4');
    await page.getByRole('button', { name: 'Cadastrar recurso' }).click();
    await page.getByRole('button', { name: `Inativar Sala ${suffix}` }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Confirmar' }).click();
    await page.getByRole('button', { name: `Reativar Sala ${suffix}` }).click();
    await expect(page.getByRole('button', { name: `Inativar Sala ${suffix}` })).toBeVisible();
  });

  await test.step('UC05, UC34: bloqueia, desbloqueia e anonimiza uma conta', async () => {
    const target = accountFor(testInfo.project.name, 'e2e-alvo').email;
    await open(page, 'Usuários');
    const row = page.getByRole('listitem').filter({ hasText: target });
    const confirm = page.getByRole('alertdialog').getByRole('button', { name: 'Confirmar' });
    await row.getByRole('button', { name: 'Bloquear' }).click();
    await confirm.click();
    await row.getByRole('button', { name: 'Desbloquear' }).click();
    await row.getByRole('button', { name: 'Anonimizar' }).click();
    await confirm.click();
    await expect(row).toHaveCount(0);
  });

  await test.step('UC12, UC29: abre configurações e pendências', async () => {
    await open(page, 'Configurações');
    await page.getByRole('button', { name: 'Salvar limites' }).click();
    await expect(page.getByRole('status')).toHaveText('Limites salvos.');
    await open(page, 'Pendências');
    await expect(page.getByRole('heading', { name: 'Reservas para aprovar' })).toBeVisible();
  });

  await test.step('UC23: a auditoria mostra o que foi feito', async () => {
    await open(page, 'Auditoria');
    await page.getByLabel('Área').selectOption('resources');
    await expect(page.getByRole('list', { name: 'Registros' })).toContainText(
      'resource_deactivated',
    );
    await expect(page).toHaveURL(/area=resources/);
  });
});
