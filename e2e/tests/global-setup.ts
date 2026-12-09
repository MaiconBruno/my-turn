import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import type { FullConfig } from '@playwright/test';
import { accountFor } from './accounts';

/** Cria no banco do `make up` os usuários desta execução (ADR 0009). */
export default function globalSetup(config: FullConfig): void {
  process.env.E2E_RUN_ID = randomUUID().slice(0, 8);
  process.env.E2E_PASSWORD = `E2e-${randomUUID().slice(0, 12)}-1`;

  // `e2e-alvo` é a conta que o admin bloqueia e anonimiza no teste do painel.
  const emails = config.projects.flatMap((project) =>
    (['e2e', 'e2e-alvo'] as const).map((kind) => accountFor(project.name, kind).email),
  );
  const admins = config.projects.map((project) => accountFor(project.name, 'e2e-admin').email);
  const [command = 'docker', ...args] = (process.env.COMPOSE ?? 'docker compose').split(' ');

  execFileSync(
    command,
    [
      ...args,
      'exec',
      '-T',
      '-e',
      `E2E_EMAILS=${emails.join(',')}`,
      '-e',
      `E2E_ADMIN_EMAILS=${admins.join(',')}`,
      '-e',
      'E2E_PASSWORD',
      'api',
      'npm',
      'run',
      '-s',
      'db:seed-e2e',
    ],
    { cwd: fileURLToPath(new URL('../..', import.meta.url)), stdio: 'inherit' },
  );
}
