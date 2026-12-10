import { expect, test, type Browser, type Page } from '@playwright/test';
import { adminAccount } from './accounts';
import { invitationLink, open, signIn } from './steps';

test('UC02, UC07, UC08, UC25, UC26, UC27, UC28, UC29, UC32: o gerente cuida das equipes', async ({
  page: admin,
  browser,
  request,
}, testInfo) => {
  test.setTimeout(60_000);
  const run = `${testInfo.project.name}.${String(process.env.E2E_RUN_ID)}`;
  const suffix = `${testInfo.project.name} ${String(process.env.E2E_RUN_ID)}`;
  const { password } = adminAccount();
  const names = {
    marina: `Marina ${suffix}`,
    otavio: `Otávio ${suffix}`,
    solta: `Solta ${suffix}`,
    novato: `Novato ${suffix}`,
  };
  const teamA = `Alfa ${suffix}`;
  const teamB = `Beta ${suffix}`;

  /** Quem convida já está na tela de usuários; o convidado cria a conta num navegador próprio. */
  const invite = async (from: Page, key: keyof typeof names, role?: string, team?: string) => {
    const email = `${key}.gerente.${run}@falqon.test`;
    await from.getByLabel('E-mail do convidado').fill(email);
    if (role) await from.getByLabel('Nível', { exact: true }).selectOption(role);
    if (team) await from.getByLabel('Equipe do convidado').selectOption({ label: team });
    await from.getByRole('button', { name: 'Enviar convite' }).click();
    // RF82: o administrador vê o e-mail inteiro; o gerente, mascarado.
    const shown = from === admin ? email : `${email.slice(0, 2)}***@falqon.test`;
    const pending = from.getByRole('list', { name: 'Convites pendentes' });
    await expect(pending.getByRole('listitem').filter({ hasText: shown })).toHaveCount(1);
    return join(browser, await invitationLink(request, email), names[key], password);
  };

  await signIn(admin, adminAccount());
  await open(admin, 'Usuários');
  const marina = await invite(admin, 'marina', 'manager');
  const otavio = await invite(admin, 'otavio', 'manager');
  await invite(admin, 'solta', 'collaborator');

  await test.step('UC25: cada gerente cria a sua equipe', async () => {
    for (const [page, team] of [
      [marina, teamA],
      [otavio, teamB],
    ] as const) {
      await open(page, 'Equipes');
      await page.getByLabel('Nome da equipe').fill(team);
      await page.getByRole('button', { name: 'Criar equipe' }).click();
      await expect(page.getByRole('button', { name: new RegExp(team) })).toBeVisible();
    }
  });

  await test.step('UC02, UC27: convida um colaborador para a própria equipe', async () => {
    await open(marina, 'Usuários');
    await invite(marina, 'novato', undefined, teamA);
    await marina.reload();
    const row = marina.getByRole('listitem').filter({ hasText: names.novato });
    await expect(row).toContainText('***@falqon.test');
    await expect(row.getByRole('button')).toHaveCount(0);
  });

  await test.step('UC28: traz quem está sem equipe', async () => {
    await open(otavio, 'Equipes');
    await openTeam(otavio, teamB);
    await otavio
      .getByLabel('Adicionar colaborador sem equipe')
      .selectOption({ label: names.solta });
    await otavio
      .getByRole('region', { name: teamB })
      .getByRole('button', { name: 'Adicionar', exact: true })
      .click();
    await expect(otavio.getByRole('list', { name: `Colaboradores de ${teamB}` })).toContainText(
      names.solta,
    );
  });

  await test.step('UC07, UC32: pede, cancela e pede de novo a transferência', async () => {
    await open(marina, 'Equipes');
    const ask = async () => {
      await marina
        .getByLabel('Colaborador a transferir')
        .selectOption({ label: `${names.novato} (${teamA})` });
      await marina.getByLabel('Equipe de destino').selectOption({ label: teamB });
      await marina.getByRole('button', { name: 'Pedir transferência' }).click();
    };
    const cancel = marina.getByRole('button', {
      name: `Cancelar transferência de ${names.novato}`,
    });
    await ask();
    await cancel.click();
    await expect(cancel).toHaveCount(0);
    await ask();
    await expect(cancel).toBeVisible();
  });

  await test.step('UC08, UC29: a outra ponta aceita nas pendências', async () => {
    await open(otavio, 'Pendências');
    await otavio.getByRole('button', { name: `Aceitar transferência de ${names.novato}` }).click();
    await open(otavio, 'Equipes');
    await openTeam(otavio, teamB);
    await expect(otavio.getByRole('list', { name: `Colaboradores de ${teamB}` })).toContainText(
      names.novato,
    );
  });

  await test.step('UC26: integra outro gerente, que aceita', async () => {
    await otavio.getByLabel('Gerente que recebe o pedido').selectOption({ label: names.marina });
    await otavio.getByRole('button', { name: 'Enviar pedido' }).click();
    await open(otavio, 'Equipes');
    await expect(
      otavio.getByRole('list', { name: 'Pedidos de passagem e integração enviados' }),
    ).toContainText(names.marina);

    await open(marina, 'Pendências');
    await marina.getByRole('button', { name: `Aceitar pedido da equipe ${teamB}` }).click();
    await open(marina, 'Equipes');
    await expect(marina.getByRole('button', { name: new RegExp(teamB) })).toBeVisible();
    await open(marina, 'Pendências');
    await expect(marina.getByLabel('Filtrar por equipe')).toBeVisible();
  });

  await test.step('UC26: passa a equipe a outro gerente, que aceita', async () => {
    await open(marina, 'Equipes');
    await openTeam(marina, teamA);
    const card = marina.getByRole('region', { name: teamA });
    await card.getByLabel('O que fazer').selectOption('handover');
    await card.getByLabel('Gerente que recebe o pedido').selectOption({ label: names.otavio });
    await card.getByRole('button', { name: 'Enviar pedido' }).click();
    await open(marina, 'Equipes');
    await expect(
      marina.getByRole('list', { name: 'Pedidos de passagem e integração enviados' }),
    ).toContainText(names.otavio);

    await open(otavio, 'Pendências');
    await otavio.getByRole('button', { name: `Aceitar pedido da equipe ${teamA}` }).click();
    await open(otavio, 'Equipes');
    await expect(otavio.getByRole('button', { name: new RegExp(teamA) })).toBeVisible();
    await marina.reload();
    await expect(marina.getByRole('button', { name: new RegExp(teamB) })).toBeVisible();
    await expect(marina.getByRole('button', { name: new RegExp(teamA) })).toHaveCount(0);
  });
});

/** O cartão da equipe abre o detalhe dela. */
async function openTeam(page: Page, team: string): Promise<void> {
  await page.getByRole('button', { name: new RegExp(team) }).click();
  await expect(page.getByRole('region', { name: team })).toBeVisible();
}

async function join(browser: Browser, link: string, name: string, password: string): Promise<Page> {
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
