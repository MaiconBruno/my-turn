import { expect, test, type Page } from '@playwright/test';
import { adminAccount } from './accounts';
import { acceptInvitation, invitationLink, open, pickDay, signIn } from './steps';

/** Próximo dia útil a partir de depois de amanhã, no formato `AAAA-MM-DD`. */
function workday(): string {
  const date = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  while (date.getUTCDay() === 0 || date.getUTCDay() === 6) date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

/** Abre "Nova reserva" no recurso escolhido. */
async function newReservation(page: Page, category: RegExp, resource: string): Promise<void> {
  await open(page, 'Reservas');
  await page.getByRole('link', { name: 'Nova reserva' }).click();
  await page.getByRole('button', { name: category }).click();
  await page.getByRole('button', { name: resource }).click();
}

async function period(page: Page, day: string, start: string, end: string): Promise<void> {
  await pickDay(page, day);
  await page.getByLabel('Início').fill(start);
  await page.getByLabel('Fim').fill(end);
}

test('UC10, UC13, UC14: mesa compartilhada, do cadastro à reserva no mapa', async ({
  page: admin,
  browser,
  request,
}, testInfo) => {
  test.setTimeout(120_000);
  const run = `${testInfo.project.name}.${String(process.env.E2E_RUN_ID)}`;
  const suffix = `${testInfo.project.name} ${String(process.env.E2E_RUN_ID)}`;
  const { password } = adminAccount();
  const table = `Bancada ${suffix}`;
  const email = `mesa.mapas.${run}@falqon.test`;
  const date = workday();

  await signIn(admin, adminAccount());
  await open(admin, 'Recursos');
  await admin.getByLabel('Categoria', { exact: true }).selectOption('workstation');
  await admin.getByLabel('Tipo de estação').selectOption('shared_table');
  await admin.getByLabel('Nome', { exact: true }).fill(table);
  await admin.getByLabel('Localização').fill('1º andar');
  await admin.getByLabel('Lugares').fill('4');
  await admin.getByRole('button', { name: 'Cadastrar recurso' }).click();
  await admin.getByRole('button', { name: /^Estações de trabalho:/ }).click();
  await expect(admin.getByRole('button', { name: `Inativar ${table}` })).toBeVisible();

  await open(admin, 'Usuários');
  await admin.getByLabel('E-mail do convidado').fill(email);
  await admin.getByLabel('Nível', { exact: true }).selectOption('manager');
  await admin.getByRole('button', { name: 'Enviar convite' }).click();
  const link = await invitationLink(request, email);
  const person = await acceptInvitation(browser, link, `Mia ${suffix}`, password);

  await newReservation(person, /^Estações de trabalho:/, `${table} (Estação de trabalho)`);
  await period(person, date, '09:00', '10:00');
  await expect(person.getByText('4 de 4 lugares livres')).toBeVisible();
  await person.getByRole('button', { name: 'Reservar das 09:00 às 10:00' }).click();
  await person.getByRole('button', { name: 'Confirmar reserva' }).click();
  await expect(person.getByText('Reserva confirmada.')).toBeVisible();
  await expect(person.getByText('3 de 4 lugares livres')).toBeVisible();
  await expect(person.getByRole('img', { name: /^Lugar A1\. Sua reserva\./ })).toBeVisible();
});
