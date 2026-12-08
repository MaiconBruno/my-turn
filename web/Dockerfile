# Front do Falqon no ambiente local: build estático do Vite servido pelo Nginx, que repassa
# /api/* para a API (mesma origem, sem CORS; ADR 0008).
FROM node:24.23.0-alpine3.25 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.30.8-alpine3.24 AS runtime
# A imagem do Nginx aplica envsubst nos templates (WEB_PORT, API_HOST, API_PORT) ao subir.
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
