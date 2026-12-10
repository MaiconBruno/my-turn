import { expect, test, type Page } from '@playwright/test';
import { adminAccount } from './accounts';
import { acceptInvitation, invitationLink, open, pickDay, signIn } from './steps';

/** A menor largura da conferência (RNF14). */
const NARROW = { width: 320, height: 700 };

/** Nenhuma tela rola na horizontal: o conteúdo cabe na largura. */
async function expectFits(page: Page, screen: string): Promise<void> {
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await expect(page.getByText('Carregando…')).toHaveCount(0);
  // Com `SHOTS=/pasta`, guarda a imagem de cada tela para conferência visual.
  if (process.env.SHOTS) {
    const name = `${test.info().project.name}-${screen.replace(/\W+/g, '_')}.png`;
    await page.screenshot({ path: `${process.env.SHOTS}/${name}`, fullPage: true });
  }
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra, `${screen} passa da largura em ${String(extra)} px`).toBeLessThanOrEqual(0);
}

test('RNF14: as telas cabem em 320 px, sem rolagem horizontal', async ({
  page,
  browser,
  request,
}, testInfo) => {
  test.setTimeout(120_000);
  await page.setViewportSize(NARROW);
  const suffix = `${testInfo.project.name} ${String(process.env.E2E_RUN_ID)}`;
  const table = `Bancada estreita ${suffix}`;

  for (const path of ['/login', '/esqueci-senha']) {
    await page.goto(path);
    await expectFits(page, path);
  }

  await signIn(page, adminAccount());
  // Os dados que alargam as telas são criados aqui, sem depender dos outros testes: e-mails
  // longos num convite pendente, num gerente e num membro de equipe.
  const run = `${testInfo.project.name}.${String(process.env.E2E_RUN_ID)}`;
  const { password } = adminAccount();
  const email = (who: string) => `${who}.com.um.endereco.bem.comprido.${run}@falqon.test`;
  /** `shown`: o que a lista mostra; o gerente vê o e-mail mascarado (RNF30). */
  const invite = async (from: Page, address: string, shown = address) => {
    await from.getByLabel('E-mail do convidado').fill(address);
    await from.getByRole('button', { name: 'Enviar convite' }).click();
    await expect(from.getByRole('list', { name: 'Convites pendentes' })).toContainText(shown);
  };
  await open(page, 'Usuários');
  await invite(page, email('pendente'));
  await expectFits(page, 'Usuários: convite pendente');
  await page.getByLabel('Nível', { exact: true }).selectOption('manager');
  await invite(page, email('gerencia'));
  const manager = await acceptInvitation(
    browser,
    await invitationLink(request, email('gerencia')),
    `Gerência estreita ${suffix}`,
    password,
  );
  await manager.setViewportSize(NARROW);
  const team = `Equipe estreita ${suffix}`;
  await open(manager, 'Equipes');
  await manager.getByLabel('Nome da equipe').fill(team);
  await manager.getByRole('button', { name: 'Criar equipe' }).click();
  await expect(manager.getByRole('button', { name: new RegExp(team) })).toBeVisible();
  await open(manager, 'Usuários');
  await manager.getByLabel('Equipe do convidado').selectOption({ label: team });
  await invite(manager, email('membro'), team);
  await expectFits(manager, 'Gerente: usuários');
  const member = await acceptInvitation(
    browser,
    await invitationLink(request, email('membro')),
    `Membro estreito ${suffix}`,
    password,
  );
  await member.context().close();
  await open(manager, 'Equipes');
  await manager.reload();
  await expectFits(manager, 'Gerente: lista de equipes');
  await manager.getByRole('button', { name: new RegExp(team) }).click();
  await expect(manager.getByText(email('membro'), { exact: false })).toHaveCount(0);
  await expect(
    manager.getByRole('list', { name: `Colaboradores de ${team}`, exact: true }),
  ).toContainText('Membro estreito');
  await expectFits(manager, 'Gerente: equipe');
  await manager.context().close();

  for (const screen of [
    'Recursos',
    'Reservas',
    'Pendências',
    'Equipes',
    'Usuários',
    'Perfil',
    'Auditoria',
    'Configurações',
  ]) {
    await open(page, screen);
    await expect(page.getByRole('heading', { level: 1, name: screen })).toBeVisible();
    await expectFits(page, screen);
  }
  await page.goto('/notificacoes');
  await expectFits(page, 'Notificações');

  // O mapa mais largo: a mesa compartilhada cheia de lugares.
  await page.goto('/recursos');
  await page.getByLabel('Categoria', { exact: true }).selectOption('workstation');
  await page.getByLabel('Tipo de estação').selectOption('shared_table');
  await page.getByLabel('Nome', { exact: true }).fill(table);
  await page.getByLabel('Localização').fill('Prédio administrativo, 1º andar, ala norte');
  await page.getByLabel('Lugares').fill('12');
  await page.getByRole('button', { name: 'Cadastrar recurso' }).click();
  await expect(page.getByLabel('Nome', { exact: true })).toHaveValue('');
  await page.goto('/reservas/nova');
  await expect(page.getByRole('button', { name: /^Estações de trabalho:/ })).toBeVisible();
  await expectFits(page, 'Nova reserva: categorias');
  await page.getByRole('button', { name: /^Estações de trabalho:/ }).click();
  await expectFits(page, 'Nova reserva: recursos');
  await page.getByRole('button', { name: `${table} (Estação de trabalho)` }).click();
  const day = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  while (day.getUTCDay() === 0 || day.getUTCDay() === 6) day.setUTCDate(day.getUTCDate() + 1);
  await pickDay(page, day.toISOString().slice(0, 10));
  await page.getByLabel('Início').fill('09:00');
  await page.getByLabel('Fim').fill('10:00');
  await expect(page.getByRole('group', { name: 'Mapa do espaço' })).toBeVisible();
  await expectFits(page, 'Nova reserva: mapa');
});
