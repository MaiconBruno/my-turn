import { expect, test, type Page } from '@playwright/test';
import { adminAccount } from './accounts';
import { acceptInvitation, invitationLink, open, pickDate, pickDay, signIn } from './steps';

/** Primeiro dia útil daqui a `ahead` dias, no formato `AAAA-MM-DD`. */
function workday(ahead = 2): string {
  const date = new Date(Date.now() + ahead * 24 * 60 * 60 * 1000);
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

/** Reserva no mapa o período já escolhido e confirma no popup. */
async function book(page: Page, start: string, end: string): Promise<void> {
  await page.getByRole('button', { name: `Reservar das ${start} às ${end}` }).click();
  await page.getByRole('button', { name: 'Confirmar reserva' }).click();
}

test('UC10, UC13, UC14: do cadastro à reserva em cada visualização', async ({
  page: admin,
  browser,
  request,
}, testInfo) => {
  test.setTimeout(180_000);
  const run = `${testInfo.project.name}.${String(process.env.E2E_RUN_ID)}`;
  const suffix = `${testInfo.project.name} ${String(process.env.E2E_RUN_ID)}`;
  const { password } = adminAccount();
  const table = `Bancada ${suffix}`;
  const cabin = `Cabine ${suffix}`;
  const meeting = `Plenária ${suffix}`;
  const camera = `Câmera ${suffix}`;
  const car = `Furgão ${suffix}`;
  const email = `mapas.${run}@falqon.test`;
  const date = workday();
  const trip = workday(9);

  const register = async (category: string, name: string, fields: () => Promise<void>) => {
    await admin.getByLabel('Categoria', { exact: true }).selectOption(category);
    await admin.getByLabel('Nome', { exact: true }).fill(name);
    await fields();
    await admin.getByRole('button', { name: 'Cadastrar recurso' }).click();
    // O formulário volta vazio quando o cadastro dá certo.
    await expect(admin.getByLabel('Nome', { exact: true })).toHaveValue('');
  };

  await signIn(admin, adminAccount());
  await open(admin, 'Recursos');
  await register('workstation', table, async () => {
    await admin.getByLabel('Tipo de estação').selectOption('shared_table');
    await admin.getByLabel('Localização').fill('1º andar');
    await admin.getByLabel('Lugares').fill('4');
  });
  for (const [name, capacity] of [
    [cabin, '1'],
    [meeting, '4'],
  ] as const) {
    await register('room', name, async () => {
      await admin.getByLabel('Localização').fill('2º andar');
      await admin.getByLabel('Capacidade').fill(capacity);
    });
  }
  await register('equipment', camera, async () => {
    await admin.getByLabel('Quantidade de unidades').fill('2');
  });
  await register('vehicle', car, async () => {
    await admin
      .getByLabel('Placa')
      .fill(testInfo.project.name === 'desktop' ? 'MAP1D01' : 'MAP1C02');
    await admin.getByLabel('Modelo').fill('Furgão');
    await admin.getByLabel('Capacidade').fill('3');
  });

  await open(admin, 'Usuários');
  await admin.getByLabel('E-mail do convidado').fill(email);
  await admin.getByLabel('Nível', { exact: true }).selectOption('manager');
  await admin.getByRole('button', { name: 'Enviar convite' }).click();
  const link = await invitationLink(request, email);
  const person = await acceptInvitation(browser, link, `Mia ${suffix}`, password);

  await test.step('UC14: mesa compartilhada, sem escolher lugar', async () => {
    await newReservation(person, /^Estações de trabalho:/, `${table} (Estação de trabalho)`);
    await period(person, date, '09:00', '10:00');
    await expect(person.getByText('4 de 4 lugares livres')).toBeVisible();
    await book(person, '09:00', '10:00');
    await expect(person.getByText('Reserva confirmada.')).toBeVisible();
    await expect(person.getByText('3 de 4 lugares livres')).toBeVisible();
    await expect(person.getByRole('img', { name: /^Lugar A1\. Sua reserva\./ })).toBeVisible();
  });

  await test.step('UC14: sala individual', async () => {
    await newReservation(person, /^Salas:/, `${cabin} (Sala)`);
    await period(person, date, '11:00', '12:00');
    await book(person, '11:00', '12:00');
    await expect(person.getByRole('img', { name: /Sua reserva\./ })).toBeVisible();
  });

  await test.step('UC14: sala de reunião, com a cadeira do dono antes de reservar', async () => {
    await newReservation(person, /^Salas:/, `${meeting} (Sala)`);
    await period(person, date, '14:00', '15:00');
    await expect(
      person.getByRole('img', { name: /^Lugar 1\. Nesta reserva, a confirmar\./ }),
    ).toBeVisible();
    await book(person, '14:00', '15:00');
    await expect(person.getByRole('img', { name: /^Lugar 1\. Sua reserva\./ })).toBeVisible();
  });

  await test.step('UC13, UC14: equipamento, com as unidades livres no período', async () => {
    await newReservation(person, /^Equipamentos:/, `${camera} (Equipamento)`);
    await pickDate(person, 'Data', date);
    await person.getByLabel('Início').fill('09:00');
    await person.getByLabel('Fim').fill('10:00');
    await expect(person.getByText('2 de 2 unidades livres no período escolhido.')).toBeVisible();
    await person.getByRole('button', { name: 'Continuar' }).click();
    await person.getByRole('button', { name: 'Reservar' }).click();
    await expect(person.getByText('Confirmada', { exact: true })).toBeVisible();

    // A unidade reservada sai da conta no mesmo período.
    await newReservation(person, /^Equipamentos:/, `${camera} (Equipamento)`);
    await pickDate(person, 'Data', date);
    await person.getByLabel('Início').fill('09:00');
    await person.getByLabel('Fim').fill('10:00');
    await expect(person.getByText('1 de 2 unidades livres no período escolhido.')).toBeVisible();
  });

  await test.step('UC13, UC14: veículo, por dia', async () => {
    await newReservation(person, /^Veículos:/, `${car} (Veículo)`);
    await pickDate(person, 'Primeiro dia', trip);
    await pickDate(person, 'Último dia', trip);
    await expect(person.getByText('Veículo livre no período escolhido.')).toBeVisible();
    await person.getByRole('button', { name: 'Continuar' }).click();
    await person.getByRole('button', { name: 'Reservar' }).click();
    await expect(person.getByText('Confirmada', { exact: true })).toBeVisible();

    await newReservation(person, /^Veículos:/, `${car} (Veículo)`);
    await pickDate(person, 'Primeiro dia', trip);
    await pickDate(person, 'Último dia', trip);
    await expect(person.getByText('Veículo já reservado nesse período.')).toBeVisible();
  });
});
