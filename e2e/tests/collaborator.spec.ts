import { expect, test, type Browser, type Page } from '@playwright/test';
import { adminAccount } from './accounts';
import { findInPages, emailLink, invitationLink, open, pickDay, signIn, signOut } from './steps';

/** Próximo dia útil a partir de depois de amanhã, no formato `AAAA-MM-DD`. */
function workday(): string {
  const date = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  while (date.getUTCDay() === 0 || date.getUTCDay() === 6) date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

test('UC09, UC13, UC14, UC15, UC16, UC17, UC18, UC19, UC20, UC21, UC22, UC24, UC33: o colaborador reserva e acompanha', async ({
  page: admin,
  browser,
  request,
}, testInfo) => {
  test.setTimeout(180_000);
  const run = `${testInfo.project.name}.${String(process.env.E2E_RUN_ID)}`;
  const suffix = `${testInfo.project.name} ${String(process.env.E2E_RUN_ID)}`;
  const { password } = adminAccount();
  const names = { gestor: `Gestor ${suffix}`, caio: `Caio ${suffix}`, lia: `Lia ${suffix}` };
  const email = (key: keyof typeof names) => `${key}.colab.${run}@falqon.test`;
  const room = `Reunião ${suffix}`;
  const desk = `Mesa ${suffix}`;
  const team = `Time ${suffix}`;
  const date = workday();

  const invite = async (from: Page, key: keyof typeof names, role?: string, to?: string) => {
    await from.getByLabel('E-mail do convidado').fill(email(key));
    if (role) await from.getByLabel('Nível', { exact: true }).selectOption(role);
    if (to) await from.getByLabel('Equipe do convidado').selectOption({ label: to });
    await from.getByRole('button', { name: 'Enviar convite' }).click();
    await expect(from.getByRole('status')).toHaveText('Convite enviado.');
    return join(browser, await invitationLink(request, email(key)), names[key], password);
  };

  await signIn(admin, adminAccount());
  await open(admin, 'Recursos');
  for (const [category, name] of [
    ['room', room],
    ['workstation', desk],
  ] as const) {
    await admin.getByLabel('Categoria', { exact: true }).selectOption(category);
    await admin.getByLabel('Nome', { exact: true }).fill(name);
    await admin.getByLabel('Localização').fill('3º andar');
    if (category === 'room') await admin.getByLabel('Capacidade').fill('3');
    await admin.getByRole('button', { name: 'Cadastrar recurso' }).click();
    // A lista do administrador abre pelos cartões de categoria.
    await admin
      .getByRole('button', {
        name: category === 'room' ? /^Salas:/ : /^Estações de trabalho:/,
      })
      .click();
    await findInPages(admin, 'Recursos', admin.getByRole('button', { name: `Inativar ${name}` }));
    await admin.getByRole('button', { name: '‹ Voltar às categorias' }).click();
  }
  await open(admin, 'Usuários');
  const gestor = await invite(admin, 'gestor', 'manager');
  const lia = await invite(admin, 'lia', 'collaborator');

  await open(gestor, 'Equipes');
  await gestor.getByLabel('Nome da equipe').fill(team);
  await gestor.getByRole('button', { name: 'Criar equipe' }).click();
  await expect(gestor.getByRole('button', { name: new RegExp(team) })).toBeVisible();
  await open(gestor, 'Usuários');
  const caio = await invite(gestor, 'caio', undefined, team);
  await open(gestor, 'Equipes');
  await gestor.getByRole('button', { name: new RegExp(team) }).click();
  await gestor.getByLabel('Adicionar colaborador sem equipe').selectOption({ label: names.lia });
  await gestor
    .getByRole('region', { name: team })
    .getByRole('button', { name: 'Adicionar', exact: true })
    .click();

  await test.step('UC09: quem entrou na equipe confirma a leitura', async () => {
    await lia.reload();
    const dialog = lia.getByRole('alertdialog', { name: 'Mudança de equipe' });
    await dialog.getByRole('button', { name: 'Confirmar leitura' }).click();
    await expect(dialog).toHaveCount(0);
  });

  await test.step('UC13, UC14, UC15: reserva a sala no mapa, com data, horário e participante', async () => {
    await open(caio, 'Reservas');
    await caio.getByRole('link', { name: 'Nova reserva' }).click();
    await caio.getByRole('button', { name: /^Salas:/ }).click();
    await caio.getByRole('button', { name: `${room} (Sala)` }).click();
    // ADR 0018: primeiro a data e o horário; o mapa aparece e a reserva sai dali mesmo.
    await pickDay(caio, date);
    await caio.getByLabel('Início').fill('10:00');
    await caio.getByLabel('Fim').fill('11:00');
    await expect(caio.getByRole('group', { name: 'Mapa do espaço' })).toBeVisible();
    await caio.getByRole('searchbox', { name: 'Participantes' }).fill(names.lia);
    await caio.getByRole('button', { name: `Adicionar ${names.lia} (${team})` }).click();
    await caio.getByRole('button', { name: 'Reservar das 10:00 às 11:00' }).click();
    await caio.getByRole('button', { name: 'Confirmar reserva' }).click();
    await expect(caio.getByText('Reserva enviada para aprovação.')).toBeVisible();
    await open(caio, 'Reservas');
    await expect(
      caio.getByRole('list', { name: 'Minhas reservas' }).getByText('Aguardando aprovação'),
    ).toBeVisible();
  });

  await test.step('UC16: o gerente aprova nas pendências', async () => {
    await open(gestor, 'Pendências');
    const approve = gestor.getByRole('button', { name: `Aceitar ${room} de ${names.caio}` });
    await approve.click();
    await expect(approve).toHaveCount(0);
  });

  await test.step('UC22: o dono recebe o aviso e o marca como lido', async () => {
    await caio.reload();
    await expect(
      caio.getByRole('list', { name: 'Minhas reservas' }).getByText('Confirmada'),
    ).toBeVisible();
    await caio.getByRole('button', { name: /^Notificações: [1-9]/ }).click();
    await caio.getByRole('button', { name: 'Marcar todas como lidas' }).click();
    await expect(caio.getByRole('button', { name: 'Notificações: 0 não lida(s)' })).toBeVisible();
    await caio.getByRole('link', { name: 'Ver todas' }).click();
    await expect(caio.getByRole('heading', { name: 'Notificações' })).toBeVisible();
    await expect(caio.getByText(room).first()).toBeVisible();
  });

  await test.step('UC19, UC20: a participante vê a reunião e sai dela', async () => {
    await open(lia, 'Reservas');
    await expect(lia.getByText(`participação (reserva de ${names.caio})`)).toBeVisible();
    await lia.getByRole('link', { name: `Abrir ${room}` }).click();
    await lia.getByRole('button', { name: 'Sair da reserva' }).click();
    await open(lia, 'Reservas');
    await expect(lia.getByText('Nenhuma reserva neste período.')).toBeVisible();
  });

  await test.step('UC13: quem não está na reserva vê só "Ocupado"', async () => {
    await open(lia, 'Recursos');
    await lia.getByRole('button', { name: /^Salas:/ }).click();
    await lia.getByRole('link', { name: `Ver agenda de ${room}` }).click();
    await lia.goto(`${lia.url()}?visao=dia&data=${date}`);
    await expect(lia.getByText('Ocupado')).toBeVisible();
    await expect(lia.getByText(names.caio)).toHaveCount(0);
  });

  await test.step('UC17, UC18: altera e cancela a mesa', async () => {
    await open(caio, 'Reservas');
    await caio.getByRole('link', { name: 'Nova reserva' }).click();
    await caio.getByRole('button', { name: /^Estações de trabalho:/ }).click();
    await caio.getByRole('button', { name: `${desk} (Estação de trabalho)` }).click();
    await pickDay(caio, date);
    await caio.getByLabel('Início').fill('14:00');
    await caio.getByLabel('Fim').fill('15:00');
    await caio.getByRole('button', { name: 'Reservar das 14:00 às 15:00' }).click();
    await caio.getByRole('button', { name: 'Confirmar reserva' }).click();
    await expect(caio.getByText('Reserva confirmada.')).toBeVisible();
    await open(caio, 'Reservas');
    await caio.getByRole('link', { name: `Abrir ${desk}` }).click();
    // Espera o detalhe abrir: a lista também mostra "Confirmada".
    await expect(caio.getByRole('button', { name: 'Salvar alteração' })).toBeVisible();
    await expect(caio.getByText('Confirmada', { exact: true })).toBeVisible();

    await caio.getByLabel('Fim').fill('16:00');
    await caio.getByRole('button', { name: 'Salvar alteração' }).click();
    await expect(caio.getByText(/16:00/)).toBeVisible();

    // No celular o aviso cobre o rodapé; com o ponteiro em cima ele não some sozinho.
    await caio.mouse.move(0, 0);
    await expect(caio.getByText('Reserva alterada.')).toHaveCount(0);
    await caio.getByRole('button', { name: 'Cancelar reserva' }).click();
    await caio.getByRole('button', { name: 'Confirmar cancelamento' }).click();
    await expect(caio.getByText('Cancelada')).toBeVisible();
  });

  await test.step('UC21: o gerente vê as reservas da equipe com o nome', async () => {
    await open(gestor, 'Reservas');
    await gestor.getByLabel('Mostrar').selectOption('team');
    await expect(gestor.getByRole('list', { name: 'Reservas da equipe' })).toContainText(
      names.caio,
    );
  });

  await test.step('UC33: altera o nome e a senha', async () => {
    await open(caio, 'Perfil');
    await caio.getByLabel('Seu nome').fill(`${names.caio} Silva`);
    await caio.getByRole('button', { name: 'Salvar nome' }).click();
    await expect(caio.getByText('Nome salvo.')).toBeVisible();
    await caio.getByLabel('Senha atual').fill(password);
    await caio.getByLabel('Nova senha', { exact: true }).fill(`${password}a`);
    await caio.getByLabel('Repita a nova senha').fill(`${password}a`);
    await caio.getByRole('button', { name: 'Alterar senha' }).click();
    await expect(caio.getByText('Senha alterada.')).toBeVisible();
  });

  await test.step('UC24: recupera a senha pelo e-mail', async () => {
    await signOut(caio);
    // Espera a saída terminar: senão ela leva a tela de volta ao login no meio do pedido.
    await expect(caio.getByRole('button', { name: 'Entrar' })).toBeVisible();
    await caio.getByRole('link', { name: 'Esqueci minha senha' }).click();
    await expect(caio.getByRole('button', { name: 'Enviar link' })).toBeVisible();
    await caio.getByLabel('E-mail').fill(email('caio'));
    await caio.getByRole('button', { name: 'Enviar link' }).click();
    await expect(caio.getByText('Se o e-mail estiver cadastrado')).toBeVisible();
    await caio.goto(await emailLink(request, email('caio'), /\/redefinir-senha\/[\w-]+/));
    await caio.getByLabel('Nova senha', { exact: true }).fill(`${password}b`);
    await caio.getByLabel('Repita a nova senha').fill(`${password}b`);
    await caio.getByRole('button', { name: 'Salvar senha' }).click();
    // O texto inteiro, para não casar com o toast "Senha alterada." do passo anterior.
    await expect(caio.getByText('Senha alterada. Entre com a senha nova.')).toBeVisible();
    await signIn(caio, { email: email('caio'), password: `${password}b` });
  });
});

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
