// Sobe a aplicação inteira sobre um banco descartável, com o envio de e-mail capturado.
import './env';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { UserRole } from '@prisma/client';
import { AppModule } from '../../src/app.module';
import { setupApp } from '../../src/app.setup';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import type { EnvironmentVariables } from '../../src/config/env.validation';
import { hashPassword } from '../../src/modules/auth/password';
import { MailService } from '../../src/modules/mail/mail.service';
import { createTestDatabase, type TestDatabase } from './database';

export const PASSWORD = 'Senha-de-teste-1';

export interface Sent {
  to: string;
  token: string;
}

export async function startApp() {
  const db: TestDatabase = await createTestDatabase();
  const config = new ConfigService<EnvironmentVariables, true>({ DATABASE_URL: db.url });
  const outbox: Sent[] = [];
  const mail = { failing: false };
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PrismaService)
    .useValue(new PrismaService(config))
    .overrideProvider(MailService)
    .useValue({
      sendInvitation: (to: string, token: string) => {
        if (mail.failing) return Promise.reject(new Error(`SMTP recusou ${to}`));
        outbox.push({ to, token });
        return Promise.resolve();
      },
      sendPasswordReset: (to: string, token: string) => {
        if (mail.failing) return Promise.reject(new Error(`SMTP recusou ${to}`));
        outbox.push({ to, token });
        return Promise.resolve();
      },
    })
    .compile();
  const app = module.createNestApplication<NestExpressApplication>({ logger: false });
  setupApp(app);
  await app.init();
  const passwordHash = await hashPassword(PASSWORD);

  const user = (name: string, role: UserRole = 'collaborator', teamId?: string) =>
    db.prisma.user.create({
      data: {
        name,
        role,
        teamId,
        passwordHash,
        email: `${name.toLowerCase().replaceAll(' ', '.')}@falqon.test`,
      },
    });

  /** Cliente HTTP já autenticado. */
  const signIn = async (email: string) => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password: PASSWORD })
      .expect(200);
    const cookie = String(response.get('Set-Cookie')?.[0]);
    const call = (method: 'get' | 'post' | 'patch' | 'put', path: string) =>
      request(app.getHttpServer())[method](`/api${path}`).set('Cookie', cookie);
    return {
      get: (path: string) => call('get', path),
      post: (path: string, body?: object) => call('post', path).send(body),
      patch: (path: string, body?: object) => call('patch', path).send(body),
      put: (path: string, body?: object) => call('put', path).send(body),
    };
  };

  return {
    db,
    app,
    outbox,
    mail,
    user,
    signIn,
    anonymous: () => request(app.getHttpServer()),
    close: async () => {
      await app.close();
      await db.drop();
    },
  };
}

export type TestApp = Awaited<ReturnType<typeof startApp>>;

/**
 * O `days`-ésimo dia útil depois de hoje, no horário de Brasília (UTC-3). Números diferentes dão
 * sempre datas diferentes, em qualquer dia em que o teste rode.
 */
export function workday(days: number, time: string): Date {
  const date = new Date();
  for (let left = days; left > 0;) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (![0, 6].includes(date.getUTCDay())) left -= 1;
  }
  return new Date(`${date.toISOString().slice(0, 10)}T${time}:00-03:00`);
}

let commands = 0;

/** Reserva gravada direto, para montar estados que o comando de criar recusaria. */
export async function reserve(
  app: TestApp,
  input: {
    resourceId: string;
    ownerId: string;
    startAt: Date;
    endAt: Date;
    status?: 'pending' | 'confirmed';
    participants?: string[];
    quantity?: number;
  },
) {
  const { resourceId, ownerId, startAt, endAt, status = 'confirmed' } = input;
  const participants = input.participants ?? [];
  const resource = await app.db.prisma.resource.findUniqueOrThrow({ where: { id: resourceId } });
  const owner = await app.db.prisma.user.findUniqueOrThrow({ where: { id: ownerId } });
  commands += 1;
  return app.db.prisma.reservation.create({
    data: {
      resourceId,
      ownerId,
      createdById: ownerId,
      startAt,
      endAt,
      quantity: input.quantity,
      participants: { create: participants.map((userId) => ({ userId })) },
      statusControl: {
        create: {
          resourceId,
          periodStart: startAt,
          periodEnd: endAt,
          status,
          occupiesSlot: true,
          isExclusive: resource.category !== 'equipment' && resource.occupancyMode === 'exclusive',
          commandId: `teste-${commands}`,
        },
      },
      agendaView: {
        create: {
          resourceId,
          resourceName: resource.name,
          category: resource.category,
          startAt,
          endAt,
          status,
          ownerId,
          ownerName: owner.name,
          teamId: owner.teamId,
          participantIds: participants,
        },
      },
    },
  });
}

export const statusOf = async (app: TestApp, reservationId: string) =>
  (await app.db.prisma.reservationStatusControl.findUniqueOrThrow({ where: { reservationId } }))
    .status;

/** Os itens de uma resposta paginada (RNF35). */
export const itemsOf = <T = Record<string, unknown>>(response: { body: unknown }) =>
  (response.body as { items: T[] }).items;
