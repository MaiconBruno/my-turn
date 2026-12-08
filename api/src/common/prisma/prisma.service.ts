import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient } from '@prisma/client';
import type { AppConfigService } from '../../config/types';

export type TransactionClient = Prisma.TransactionClient;

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(@Inject(ConfigService) config: AppConfigService) {
    const connectionString = config.get('DATABASE_URL', { infer: true });
    // A sessão fica em UTC: o adaptador grava os instantes errados em outro fuso (RNF19).
    super({ adapter: new PrismaPg({ connectionString, options: '-c timezone=UTC' }) });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }

  /**
   * Executa tudo numa transação só: se algo lançar, nada é gravado.
   * O isolamento é `read committed` porque a concorrência é resolvida por travas
   * explícitas (ADR 0003): depois de esperar a trava, a leitura precisa ver o que
   * a outra transação acabou de gravar.
   */
  transaction<T>(work: (tx: TransactionClient) => Promise<T>): Promise<T> {
    return this.$transaction(work, {
      isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
    });
  }
}
