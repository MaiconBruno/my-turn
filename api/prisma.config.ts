// Configuração da CLI do Prisma. A URL do banco vem só do ambiente (RNF23).
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  // `prisma generate` não precisa de banco, então a URL pode faltar no build.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
