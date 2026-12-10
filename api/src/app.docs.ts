import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { NodeEnv } from './config/env.validation';

export const DOCS_PATH = '/api/docs';

/**
 * Contrato da API em `/api/docs` (Scalar) e `/api/docs/openapi.json`, só em desenvolvimento
 * (ADR 0012). Em produção e nos testes nenhuma das duas rotas existe.
 */
export function setupApiDocs(app: NestExpressApplication, nodeEnv: NodeEnv): boolean {
  if (nodeEnv !== NodeEnv.Development) return false;

  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('Falqon My Turn API')
      .setVersion('1.0.0')
      .addCookieAuth('session')
      .build(),
  );
  app.use(`${DOCS_PATH}/openapi.json`, (_req: Request, res: Response) => {
    res.json(document);
  });
  app.use(DOCS_PATH, apiReference({ content: document }));
  return true;
}
