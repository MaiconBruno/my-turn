# Comandos únicos do Falqon My Turn, os mesmos para pessoas e para a IA (CLAUDE.md, "Comandos").
# `make` sozinho lista todos. O ambiente sobe no Docker; lint, tipos e testes rodam no host
# (os de integração usam o Postgres do `DATABASE_URL`).

SHELL := /bin/bash
.DEFAULT_GOAL := help

# Troque o motor do compose sem editar o arquivo: `make up COMPOSE="podman compose"`.
COMPOSE ?= docker compose
# Pastas com testes unitários e cobertura própria (95% em cada uma; ADR 0009).
PROJECTS := api web
# Pastas que passam por lint e verificação de tipos.
CODE_PROJECTS := $(PROJECTS) e2e

# Portas para as mensagens do `make up`. O .env é lido se existir; nunca é criado sozinho.
-include .env
WEB_PORT ?= 47080
MAILPIT_WEB_PORT ?= 47025
# O E2E sobe um ambiente próprio e descartável, em outras portas (ADR 0014).
E2E_WEB_PORT ?= 47081
E2E_DB_PORT ?= 47433
E2E_MAILPIT_WEB_PORT ?= 47026
# `make dev`: hot-reload, com a API e o front no host (docker/compose.dev.yml).
DEV_COMPOSE = $(COMPOSE) -f docker-compose.yml -f docker/compose.dev.yml
API_PORT ?= 47300
DEV_WEB_PORT ?= 47090
E2E_COMPOSE = $(COMPOSE) -p falqon-e2e -f docker-compose.yml -f docker/compose.e2e.yml

.PHONY: help install env up dev dev-start down logs migrate seed seed-dev get-account lint typecheck test test-cov test-integration test-e2e check

help: ## lista os comandos
	@grep -hE '^[a-z0-9-]+:.*## ' $(firstword $(MAKEFILE_LIST)) | awk 'BEGIN {FS = ":.*## "} {printf "  make %-10s %s\n", $$1, $$2}'

# Dependências de cada pasta: reinstala quando o package-lock.json muda.
%/node_modules/.installed: %/package-lock.json
	cd $* && npm ci
	@touch $@

node_modules/.installed: package-lock.json
	npm ci
	@touch $@

install: node_modules/.installed $(CODE_PROJECTS:%=%/node_modules/.installed) ## instala as dependências da raiz, api/, web/ e e2e/

env: ## cria o .env a partir do .env.example, se ainda não existir
	@if [ ! -f .env ]; then cp .env.example .env; echo "Criado .env a partir de .env.example. Revise os valores."; fi

up: env ## sobe web, api, db e mailpit e espera todos ficarem prontos
	$(COMPOSE) up -d --build --wait
	@echo "Falqon My Turn:  http://localhost:$(WEB_PORT)"
	@echo "Mailpit: http://localhost:$(MAILPIT_WEB_PORT)"

dev: api/node_modules/.installed web/node_modules/.installed env ## hot-reload: banco e Mailpit no Docker, API e front no host (Ctrl+C encerra)
	@# Num make novo: o .env acabou de ser criado e este make já o tinha lido (vazio).
	@$(MAKE) --no-print-directory dev-start

# Parte do `make dev`, com o .env já lido. Não chame direto.
dev-start:
	@test -n "$(DATABASE_URL)" || { echo "Defina DATABASE_URL no .env."; exit 1; }
	$(COMPOSE) stop api web
	$(DEV_COMPOSE) up -d --wait db mailpit
	npm --prefix api run db:generate
	DATABASE_URL="$(DATABASE_URL)" npm --prefix api run db:migrate
	@# Mesmo seed que a API do Docker roda na subida: o primeiro admin, se faltar (RF46).
	@DATABASE_URL="$(DATABASE_URL)" SEED_ADMIN_NAME="$(SEED_ADMIN_NAME)" \
	  SEED_ADMIN_EMAIL="$(SEED_ADMIN_EMAIL)" SEED_ADMIN_PASSWORD="$(SEED_ADMIN_PASSWORD)" \
	  npm --prefix api run --silent db:seed
	@echo "Falqon My Turn (hot-reload): http://localhost:$(DEV_WEB_PORT)"
	@echo "Mailpit: http://localhost:$(MAILPIT_WEB_PORT)"
	@# Os binários rodam direto, sem npm no meio, para o sinal de encerrar chegar a eles. Se um
	@# dos dois cair, o outro é encerrado junto.
	@trap 'kill $$(jobs -p) 2>/dev/null; wait' INT TERM EXIT; \
	(cd api && APP_URL=http://localhost:$(DEV_WEB_PORT) API_HOST=127.0.0.1 \
	  exec node_modules/.bin/nest start --watch) & \
	(cd web && VITE_API_PROXY=http://localhost:$(API_PORT) \
	  exec node_modules/.bin/vite --host 127.0.0.1 --port $(DEV_WEB_PORT) --strictPort) & \
	wait -n

down: ## derruba os containers (o volume do banco fica)
	$(COMPOSE) down

logs: ## acompanha os logs de todos os serviços
	$(COMPOSE) logs -f --tail=200

migrate: ## aplica as migrações do Prisma no banco do Docker
	$(COMPOSE) exec api npm run db:migrate

seed: ## cria o primeiro admin e as configurações padrão (RF46)
	$(COMPOSE) exec api npm run db:seed

seed-dev: ## carrega dados de exemplo para desenvolvimento (nunca usado pelo E2E)
	$(COMPOSE) exec api npm run db:seed-dev

get-account: ## mostra login e senha de uma conta de teste: make get-account TESTING=manager (admin, manager ou collaborator)
	$(COMPOSE) exec api npm run db:get-account -- --testing "$(TESTING)"

lint: install ## ESLint e Prettier em api/, web/ e e2e/
	@set -e; for p in $(CODE_PROJECTS); do echo "== lint: $$p"; npm --prefix $$p run lint; done

typecheck: install ## verificação de tipos em api/, web/ e e2e/
	@set -e; for p in $(CODE_PROJECTS); do echo "== typecheck: $$p"; npm --prefix $$p run typecheck; done

test: install ## testes unitários e de componente de api/ e web/
	@set -e; for p in $(PROJECTS); do echo "== test: $$p"; npm --prefix $$p run test; done

test-cov: install ## testes com cobertura (a API precisa do Postgres); falha abaixo de 95%
	@set -e; for p in $(PROJECTS); do echo "== test:cov: $$p"; DATABASE_URL="$(DATABASE_URL)" npm --prefix $$p run test:cov; done

test-integration: install ## testes de integração; precisam do Postgres (`docker compose up -d db`)
	DATABASE_URL="$(DATABASE_URL)" npm --prefix api run test:integration

test-e2e: install env ## Playwright num ambiente próprio, apagado ao final
	@export WEB_PORT=$(E2E_WEB_PORT) DB_PORT=$(E2E_DB_PORT) MAILPIT_WEB_PORT=$(E2E_MAILPIT_WEB_PORT) \
	  COMPOSE="$(E2E_COMPOSE)"; \
	$$COMPOSE down -v && trap "$$COMPOSE down -v" EXIT && \
	$$COMPOSE up -d --build --wait && npm --prefix e2e run test

check: lint typecheck test-cov test-integration ## critério de "terminei": lint, tipos, cobertura de 95% e integração
	@echo "make check: tudo certo."
