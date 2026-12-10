import { expect, test } from '@playwright/test';
import { adminAccount } from './accounts';
import { acceptInvitation, findInPages, invitationLink, open, selectTeam, signIn } from './steps';

test('UC31, UC04, UC06: o admin cuida de convite, nível e membro de equipe', async ({
  page,
  browser,
  request,
}, testInfo) => {
  const admin = adminAccount();
  const run = `${testInfo.project.name}.${String(process.env.E2E_RUN_ID)}`;
  const suffix = `${testInfo.project.name} ${String(process.env.E2E_RUN_ID)}`;
  const guest = `reenvio.${run}@falqon.test`;
  const member = `membro.${run}@falqon.test`;
  const memberName = `Membro ${suffix}`;
  const team = `Grupo ${suffix}`;
  const boss = `chefe.${run}@falqon.test`;
  const bossName = `Chefe ${suffix}`;
  const pending = page.getByRole('list', { name: 'Convites pendentes' });

  await signIn(page, admin);

  await test.step('UC31: reenvia e cancela um convite pendente', async () => {
    await open(page, 'Usuários');
    await page.getByLabel('E-mail do convidado').fill(guest);
    await page.getByRole('button', { name: 'Enviar convite' }).click();
    const row = pending.getByRole('listitem').filter({ hasText: guest });
    await expect(row).toHaveCount(1);
    await row.getByRole('button', { name: 'Reenviar' }).click();
    // O reenvio troca o convite: cancelar antes de a lista voltar atinge o antigo, já fechado.
    await expect(page.getByText('Convite enviado.')).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await row.getByRole('button', { name: 'Cancelar convite' }).click();
    await expect(row).toHaveCount(0);
  });

  await test.step('UC02, UC03, UC25: convida um gerente e cria a equipe dele', async () => {
    await open(page, 'Usuários');
    await page.getByLabel('E-mail do convidado').fill(boss);
    await page.getByLabel('Nível', { exact: true }).selectOption('manager');
    await page.getByRole('button', { name: 'Enviar convite' }).click();
    await expect(pending.getByRole('listitem').filter({ hasText: boss })).toHaveCount(1);
    const visitor = await acceptInvitation(
      browser,
      await invitationLink(request, boss),
      bossName,
      admin.password,
    );
    await visitor.context().close();

    await open(page, 'Equipes');
    await page.getByLabel('Nome da equipe').fill(team);
    await page.getByLabel('Gerente', { exact: true }).selectOption({ label: bossName });
    await page.getByRole('button', { name: 'Criar equipe' }).click();
    await selectTeam(page, team);
  });

  await test.step('UC02, UC03: convida um colaborador para a equipe', async () => {
    await open(page, 'Usuários');
    await page.getByLabel('E-mail do convidado').fill(member);
    await page.getByRole('button', { name: 'Enviar convite' }).click();
    await expect(pending.getByRole('listitem').filter({ hasText: member })).toHaveCount(1);
    const visitor = await acceptInvitation(
      browser,
      await invitationLink(request, member),
      memberName,
      admin.password,
    );
    await visitor.context().close();
  });

  await test.step('UC04: promove e rebaixa o colaborador', async () => {
    await open(page, 'Usuários');
    await page.reload();
    const level = page.getByLabel(`Nível de acesso de ${memberName}`);
    await findInPages(page, 'Usuários', level);
    await level.selectOption('manager');
    await findInPages(page, 'Usuários', level);
    await expect(level).toHaveValue('manager');
    await level.selectOption('collaborator');
    await findInPages(page, 'Usuários', level);
    await expect(level).toHaveValue('collaborator');
  });

  await test.step('UC28, UC06: coloca e remove o colaborador da equipe', async () => {
    await open(page, 'Equipes');
    await page.reload();
    await selectTeam(page, team);
    await page
      .getByLabel(`Adicionar ou mover colaborador para ${team}`)
      .selectOption({ label: memberName });
    const members = page.getByRole('list', { name: `Colaboradores de ${team}`, exact: true });
    await expect(members).toContainText(memberName);
    await page.getByRole('button', { name: `Remover ${memberName}` }).click();
    await expect(page.getByRole('button', { name: `Remover ${memberName}` })).toHaveCount(0);
  });
});
