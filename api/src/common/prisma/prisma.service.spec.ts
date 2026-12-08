import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import type { EnvironmentVariables } from '../../config/env.validation';
import { PrismaService } from './prisma.service';

function createService(): PrismaService {
  const config = new ConfigService<EnvironmentVariables, true>({
    DATABASE_URL: 'postgresql://usuario@localhost:1/banco',
  });
  return new PrismaService(config);
}

describe('PrismaService', () => {
  it('infra: conecta quando o módulo sobe e desconecta quando desce', async () => {
    const service = createService();
    const connect = jest.spyOn(service, '$connect').mockResolvedValue();
    const disconnect = jest.spyOn(service, '$disconnect').mockResolvedValue();

    await service.onModuleInit();
    await service.onModuleDestroy();

    expect(connect).toHaveBeenCalledTimes(1);
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it('RNF06: abre a transação em read committed e devolve o resultado', async () => {
    const service = createService();
    const transaction = jest.spyOn(service, '$transaction').mockResolvedValue('feito');
    const work = jest.fn();

    await expect(service.transaction(work)).resolves.toBe('feito');
    expect(transaction).toHaveBeenCalledWith(work, {
      isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
    });
  });
});
