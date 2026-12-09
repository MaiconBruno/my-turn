# Comandos únicos do Falqon, os mesmos para pessoas e para a IA (CLAUDE.md, "Comandos").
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
# Exportadas para o Playwright (`make test-e2e`) testar as mesmas portas do `make up`.
export WEB_PORT MAILPIT_WEB_PORT
# O E2E cria os próprios usuários pelo mesmo motor do compose.
export COMPOSE

.PHONY: help install env up down logs migrate seed seed-dev lint typecheck test test-cov test-integration test-e2e check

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
	@echo "Falqon:  http://localhost:$(WEB_PORT)"
	@echo "Mailpit: http://localhost:$(MAILPIT_WEB_PORT)"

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

test-e2e: install ## Playwright contra o ambiente do `make up` (suba antes)
	npm --prefix e2e run test

check: lint typecheck test-cov test-integration ## critério de "terminei": lint, tipos, cobertura de 95% e integração
	@echo "make check: tudo certo."
