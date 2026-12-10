import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUrl,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

export enum NodeEnv {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

export enum LogLevel {
  Fatal = 'fatal',
  Error = 'error',
  Warn = 'warn',
  Log = 'log',
  Debug = 'debug',
  Verbose = 'verbose',
}

/** Valor do `.env.example`: é público, então não assina sessão em produção. */
const EXAMPLE_JWT_SECRET = 'troque-este-segredo-somente-para-uso-local';

/**
 * Variáveis de ambiente lidas pela API. A lista completa, com exemplos, fica no `.env.example`
 * da raiz. Valores com padrão são opcionais; os demais derrubam a subida se faltarem (RNF23).
 */
export class EnvironmentVariables {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  // Números com tipo explícito: o class-transformer usa o tipo declarado para converter o texto.
  @IsInt()
  @Min(1)
  @Max(65535)
  API_PORT: number = 47300;

  /** Onde a API escuta. No Docker, todas as interfaces da rede interna; no `make dev`, só a máquina. */
  @IsString()
  @IsNotEmpty()
  API_HOST: string = '0.0.0.0';

  @IsEnum(LogLevel)
  LOG_LEVEL: LogLevel = LogLevel.Log;

  @IsUrl({ protocols: ['postgresql', 'postgres'], require_tld: false })
  DATABASE_URL!: string;

  @IsUrl({ require_tld: false })
  APP_URL!: string;

  // Assina o cookie de sessão (ADR 0006).
  @IsString()
  @MinLength(32)
  JWT_SECRET!: string;

  @IsString()
  @IsNotEmpty()
  SMTP_HOST!: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  SMTP_PORT!: number;

  @IsEmail({ require_tld: false, allow_display_name: true })
  MAIL_FROM!: string;

  // Limites de requisições (arquitetura 6.1): quantidade de pedidos por janela, em segundos.
  @IsInt() @Min(1) THROTTLE_LOGIN_LIMIT: number = 5;
  @IsInt() @Min(1) THROTTLE_LOGIN_IP_LIMIT: number = 100;
  @IsInt() @Min(1) THROTTLE_LOGIN_EMAIL_LIMIT: number = 20;
  @IsInt() @Min(1) THROTTLE_LOGIN_TTL_SECONDS: number = 900;
  @IsInt() @Min(1) THROTTLE_FORGOT_PASSWORD_LIMIT: number = 3;
  @IsInt() @Min(1) THROTTLE_FORGOT_PASSWORD_TTL_SECONDS: number = 3600;
  @IsInt() @Min(1) THROTTLE_TOKEN_LIMIT: number = 10;
  @IsInt() @Min(1) THROTTLE_TOKEN_TTL_SECONDS: number = 900;
  @IsInt() @Min(1) THROTTLE_INVITATION_LIMIT: number = 20;
  @IsInt() @Min(1) THROTTLE_INVITATION_TTL_SECONDS: number = 3600;
  @IsInt() @Min(1) THROTTLE_AUTHENTICATED_LIMIT: number = 120;
  @IsInt() @Min(1) THROTTLE_AUTHENTICATED_TTL_SECONDS: number = 60;
  @IsInt() @Min(1) THROTTLE_PUBLIC_LIMIT: number = 30;
  @IsInt() @Min(1) THROTTLE_PUBLIC_TTL_SECONDS: number = 60;
}

/**
 * Converte e valida as variáveis de ambiente. Usado pelo `ConfigModule` na subida:
 * qualquer variável faltando ou inválida impede a API de subir, com a lista do que corrigir.
 */
export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const env = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
    excludeExtraneousValues: false,
  });
  const errors = validateSync(env, { skipMissingProperties: false });

  if (errors.length > 0) {
    const details = errors
      .map(
        (error) => `  - ${error.property}: ${Object.values({ ...error.constraints }).join('; ')}`,
      )
      .join('\n');
    throw new Error(`Variáveis de ambiente inválidas:\n${details}`);
  }

  if (env.NODE_ENV === NodeEnv.Production && env.JWT_SECRET === EXAMPLE_JWT_SECRET) {
    throw new Error(
      'Variáveis de ambiente inválidas:\n  - JWT_SECRET: troque o valor de exemplo em produção',
    );
  }

  return env;
}
