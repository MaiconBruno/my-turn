import { Injectable, type LoggerService, type LogLevel } from '@nestjs/common';
import { maskEmailsIn } from '../privacy/mask-email';
import { currentRequestId } from './request-context';

/** Do mais grave ao mais detalhado. `LOG_LEVEL` liga o nível escolhido e todos acima dele. */
const LEVELS: readonly LogLevel[] = ['fatal', 'error', 'warn', 'log', 'debug', 'verbose'];

export type LogWriter = (line: string) => void;

const stdoutWriter: LogWriter = (line) => {
  process.stdout.write(line);
};

/**
 * Log técnico da API: uma linha JSON por evento na saída padrão, lida com `docker compose logs`
 * (arquitetura 5.6). Cada linha leva o `request_id` da requisição em curso, quando houver (RNF29).
 * Não registra e-mail sem máscara (RNF30): quem chama passa o dado já mascarado, e a linha final
 * ainda passa por `maskEmailsIn` como rede de segurança.
 */
@Injectable()
export class JsonLogger implements LoggerService {
  private enabled: ReadonlySet<LogLevel>;

  constructor(
    level: LogLevel = 'log',
    private readonly write: LogWriter = stdoutWriter,
  ) {
    this.enabled = JsonLogger.levelsFrom(level);
  }

  static levelsFrom(level: LogLevel): ReadonlySet<LogLevel> {
    return new Set(LEVELS.slice(0, LEVELS.indexOf(level) + 1));
  }

  setLogLevels(levels: LogLevel[]): void {
    this.enabled = new Set(levels);
  }

  fatal(message: unknown, ...params: unknown[]): void {
    this.print('fatal', message, params);
  }

  error(message: unknown, ...params: unknown[]): void {
    this.print('error', message, params);
  }

  warn(message: unknown, ...params: unknown[]): void {
    this.print('warn', message, params);
  }

  log(message: unknown, ...params: unknown[]): void {
    this.print('log', message, params);
  }

  debug(message: unknown, ...params: unknown[]): void {
    this.print('debug', message, params);
  }

  verbose(message: unknown, ...params: unknown[]): void {
    this.print('verbose', message, params);
  }

  /**
   * O Nest chama `log(mensagem, contexto)` e `error(mensagem, pilha, contexto)`: o último texto
   * é o contexto e, no erro, o texto anterior é a pilha.
   */
  private print(level: LogLevel, message: unknown, params: unknown[]): void {
    if (!this.enabled.has(level)) return;

    const texts = params.filter((param): param is string => typeof param === 'string');
    const context = texts.at(-1);
    const stack = texts.length > 1 ? texts.at(-2) : undefined;

    const entry: Record<string, unknown> = {
      timestamp: new Date().toISOString(),
      level,
      context,
      request_id: currentRequestId(),
      ...JsonLogger.describe(message),
    };
    if (stack !== undefined) entry.stack = stack;

    // Rede de segurança: mesmo que quem chama esqueça, nenhum e-mail sai inteiro no log (RNF30).
    this.write(`${maskEmailsIn(JSON.stringify(entry))}\n`);
  }

  private static describe(message: unknown): Record<string, unknown> {
    if (message instanceof Error) return { message: message.message, stack: message.stack };
    if (typeof message === 'object' && message !== null) return { ...message };
    return { message: String(message) };
  }
}
