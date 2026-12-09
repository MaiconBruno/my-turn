import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { setupApiDocs } from './app.docs';
import { NodeEnv } from './config/env.validation';

jest.mock('@nestjs/swagger', () => {
  const builder = {
    setTitle: () => builder,
    setVersion: () => builder,
    addCookieAuth: () => builder,
    build: () => ({ info: {} }),
  };
  return {
    DocumentBuilder: jest.fn(() => builder),
    SwaggerModule: { createDocument: jest.fn(() => ({ openapi: '3.0.0' })) },
  };
});
jest.mock('@scalar/nestjs-api-reference', () => ({ apiReference: jest.fn(() => 'scalar') }));

const swagger = jest.requireMock<{ SwaggerModule: { createDocument: jest.Mock } }>(
  '@nestjs/swagger',
);

function fakeApp() {
  const use = jest.fn();
  return {
    app: { use },
    use,
  };
}

describe('setupApiDocs', () => {
  beforeEach(() => jest.clearAllMocks());

  it('ADR 0012: em desenvolvimento serve o Scalar e o JSON do OpenAPI', () => {
    const { app, use } = fakeApp();

    expect(setupApiDocs(app as unknown as NestExpressApplication, NodeEnv.Development)).toBe(true);

    expect(DocumentBuilder).toHaveBeenCalled();
    expect(apiReference).toHaveBeenCalledWith({ content: { openapi: '3.0.0' } });
    expect(use).toHaveBeenCalledWith('/api/docs', 'scalar');
    const [path, handler] = use.mock.calls[0] as [
      string,
      (req: unknown, res: { json: jest.Mock }) => void,
    ];
    expect(path).toBe('/api/docs/openapi.json');
    const res = { json: jest.fn() };
    handler({}, res);
    expect(res.json).toHaveBeenCalledWith({ openapi: '3.0.0' });
  });

  it.each([NodeEnv.Production, NodeEnv.Test])('ADR 0012: em %s não expõe a documentação', (env) => {
    const { app, use } = fakeApp();

    expect(setupApiDocs(app as unknown as NestExpressApplication, env)).toBe(false);

    expect(swagger.SwaggerModule.createDocument).not.toHaveBeenCalled();
    expect(use).not.toHaveBeenCalled();
  });
});
