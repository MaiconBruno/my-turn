# API do Falqon: build em um estágio, execução em outro só com dependências de produção.
FROM node:24.23.0-alpine3.25 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev && npx prisma generate

FROM node:24.23.0-alpine3.25 AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
# Migrações e seed rodam na subida (arquitetura, seção 1).
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma.config.ts ./
USER node
CMD ["sh", "-c", "npx prisma migrate deploy && npx tsx prisma/seed.ts && exec node dist/main.js"]
