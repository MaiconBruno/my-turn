import { JsonLogger } from './json-logger';
import { requestContext } from './request-context';

function capture(level?: ConstructorParameters<typeof JsonLogger>[0]) {
  const lines: Record<string, unknown>[] = [];
  const logger = new JsonLogger(level, (line) => {
    lines.push(JSON.parse(line) as Record<string, unknown>);
  });
  return { logger, lines };
}

describe('JsonLogger', () => {
  it('RNF29: escreve uma linha JSON com nível, contexto, mensagem e horário', () => {
    const { logger, lines } = capture();

    logger.log('API no ar', 'Bootstrap');

    expect(lines).toEqual([
      {
        timestamp: expect.any(String) as unknown,
        level: 'log',
        context: 'Bootstrap',
        message: 'API no ar',
      },
    ]);
  });

  it('RNF29: inclui o request_id da requisição em curso', () => {
    const { logger, lines } = capture();

    requestContext.run({ requestId: 'req-12345678' }, () => {
      logger.warn('lento');
    });

    expect(lines[0]).toMatchObject({ level: 'warn', message: 'lento', request_id: 'req-12345678' });
  });

  it('RNF29: no erro do Nest, separa a pilha do contexto', () => {
    const { logger, lines } = capture();

    logger.error('falhou', 'Error: falhou\n    at x', 'ExceptionsHandler');

    expect(lines[0]).toMatchObject({
      level: 'error',
      message: 'falhou',
      stack: 'Error: falhou\n    at x',
      context: 'ExceptionsHandler',
    });
  });

  it('RNF29: registra Error com mensagem e pilha, e objeto com seus campos', () => {
    const { logger, lines } = capture('verbose');

    logger.fatal(new Error('quebrou'));
    logger.verbose({ message: 'request completed', status: 200 }, 'HTTP');
    logger.debug(42);

    expect(lines[0]).toMatchObject({ level: 'fatal', message: 'quebrou' });
    expect(lines[0]?.stack).toEqual(expect.stringContaining('quebrou'));
    expect(lines[1]).toMatchObject({ message: 'request completed', status: 200, context: 'HTTP' });
    expect(lines[2]).toMatchObject({ level: 'debug', message: '42' });
  });

  it('RNF29: ignora níveis abaixo do configurado', () => {
    const { logger, lines } = capture('warn');

    logger.log('descartado');
    logger.debug('descartado');
    logger.verbose('descartado');
    logger.error('mantido');

    expect(lines.map((line) => line.message)).toEqual(['mantido']);
  });

  it('RNF29: aceita a troca de níveis feita pelo Nest', () => {
    const { logger, lines } = capture('log');

    logger.setLogLevels(['debug']);
    logger.log('descartado');
    logger.debug('mantido');

    expect(lines.map((line) => line.message)).toEqual(['mantido']);
  });

  it('RNF29: escreve na saída padrão por padrão', () => {
    const write = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);

    new JsonLogger().log('na saída padrão');

    expect(write).toHaveBeenCalledWith(expect.stringContaining('"message":"na saída padrão"'));
    write.mockRestore();
  });

  it('RNF30: mascara o e-mail que escapar na mensagem, no objeto e na pilha', () => {
    const { logger, lines } = capture();

    logger.error('falha com joana@empresa.com', 'pilha de ana@x.com', 'Ctx');
    logger.log({ to: 'carlos@empresa.com' });

    const text = JSON.stringify(lines);
    expect(text).not.toMatch(/joana@|ana@x|carlos@/);
    expect(text).toContain('jo***@empresa.com');
    expect(text).toContain('ca***@empresa.com');
  });
});
