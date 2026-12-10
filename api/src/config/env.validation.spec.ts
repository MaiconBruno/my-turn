import { readFileSync } from 'node:fs';
import { LogLevel, NodeEnv, validateEnv } from './env.validation';

const required = {
  DATABASE_URL: 'postgresql://falqon:falqon@db:5432/falqon',
  APP_URL: 'http://localhost:47080',
  JWT_SECRET: 'segredo-de-teste-com-mais-de-32-caracteres',
  SMTP_HOST: 'mailpit',
  SMTP_PORT: '47125',
  MAIL_FROM: 'Falqon <nao-responda@falqon.local>',
};

describe('validateEnv', () => {
  it('RNF23: aceita as variáveis obrigatórias e aplica os padrões', () => {
    const env = validateEnv({ ...required });

    expect(env.NODE_ENV).toBe(NodeEnv.Development);
    expect(env.API_PORT).toBe(47300);
    expect(env.API_HOST).toBe('0.0.0.0');
    expect(env.LOG_LEVEL).toBe(LogLevel.Log);
    expect(env.THROTTLE_LOGIN_LIMIT).toBe(5);
    expect(env.THROTTLE_LOGIN_IP_LIMIT).toBe(100);
    expect(env.THROTTLE_LOGIN_EMAIL_LIMIT).toBe(20);
    expect(env.THROTTLE_LOGIN_TTL_SECONDS).toBe(900);
  });

  it('RNF23: converte números vindos como texto do ambiente', () => {
    const env = validateEnv({
      ...required,
      API_PORT: '48000',
      API_HOST: '127.0.0.1',
      THROTTLE_PUBLIC_LIMIT: '50',
    });

    expect(env.API_PORT).toBe(48000);
    expect(env.API_HOST).toBe('127.0.0.1');
    expect(env.SMTP_PORT).toBe(47125);
    expect(env.THROTTLE_PUBLIC_LIMIT).toBe(50);
  });

  it('RNF23: recusa a subida quando falta variável obrigatória, citando o nome', () => {
    const semBanco: Partial<typeof required> = { ...required };
    delete semBanco.DATABASE_URL;

    expect(() => validateEnv(semBanco)).toThrow(/DATABASE_URL/);
  });

  it('RNF23: em produção, recusa o JWT_SECRET de exemplo do .env.example', () => {
    const example = readFileSync('../.env.example', 'utf8').match(/^JWT_SECRET=(.+)$/m)?.[1];

    expect(() => validateEnv({ ...required, NODE_ENV: 'production', JWT_SECRET: example })).toThrow(
      /JWT_SECRET/,
    );
    expect(validateEnv({ ...required, JWT_SECRET: example }).JWT_SECRET).toBe(example);
    expect(validateEnv({ ...required, NODE_ENV: 'production' }).NODE_ENV).toBe(NodeEnv.Production);
  });

  it('RNF23: recusa porta fora do intervalo e ambiente desconhecido', () => {
    expect(() => validateEnv({ ...required, API_PORT: '70000', NODE_ENV: 'staging' })).toThrow(
      /API_PORT[\s\S]*NODE_ENV|NODE_ENV[\s\S]*API_PORT/,
    );
  });

  it('RNF23: recusa URL de banco que não é do Postgres', () => {
    expect(() => validateEnv({ ...required, DATABASE_URL: 'mysql://db:3306/falqon' })).toThrow(
      /DATABASE_URL/,
    );
  });
});
