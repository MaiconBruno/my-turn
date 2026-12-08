import { defineConfig, env } from 'prisma/config';

// Configuração do CLI do Prisma 7: a URL do banco vem do ambiente (DATABASE_URL).
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: env('DATABASE_URL') },
});
