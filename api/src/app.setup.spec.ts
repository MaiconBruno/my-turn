import type { NestExpressApplication } from '@nestjs/platform-express';
import { setupApp } from './app.setup';

describe('setupApp', () => {
  it('arquitetura 4.1 e 6.1: prefixo /api, um proxy confiável e leitura de cookie', () => {
    const app = { setGlobalPrefix: jest.fn(), set: jest.fn(), use: jest.fn() };

    setupApp(app as unknown as NestExpressApplication);

    expect(app.setGlobalPrefix).toHaveBeenCalledWith('api');
    expect(app.set).toHaveBeenCalledWith('trust proxy', 1);
    expect(app.use).toHaveBeenCalledTimes(1);
  });
});
