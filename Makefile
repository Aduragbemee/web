.DEFAULT_GOAL := help
.PHONY: help install dev dev-clean build start typecheck lint verify \
        db-generate db-push db-seed db-studio \
        dev-up dev-down dev-logs dev-shell \
        prod-up prod-down prod-logs prod-health clean

APP_NAME := aduragbemeee-web
COMPOSE_DEV := docker compose -f docker-compose.yml
COMPOSE_PROD := docker compose -f docker-compose.prod.yml

##@ General
help: ## Show this help message
	@echo ""
	@echo "  Aduragbemeee Platform — 0906 Technologies Operations"
	@echo "  ----------------------------------------------------"
	@awk 'BEGIN {FS = ":.*##"; printf ""} /^[a-zA-Z0-9_-]+:.*?##/ { printf "  \033[33m%-16s\033[0m %s\n", $$1, $$2 } /^##@/ { printf "\n  \033[1m%s\033[0m\n", substr($$0, 5) } ' $(MAKEFILE_LIST)
	@echo ""

##@ Local Development
install: ## Install dependencies via pnpm
	pnpm install

dev: ## Start local Next.js development server
	pnpm dev

dev-clean: ## Clear .next cache and start fresh dev server
	rm -rf .next && pnpm dev

build: ## Build production standalone bundle
	pnpm run build

start: ## Run production Next.js server locally
	pnpm start

##@ Database (Prisma)
db-generate: ## Generate Prisma Client
	npx prisma generate

db-push: ## Sync Prisma schema to database
	npx prisma db push

db-seed: ## Bootstrap Admin accounts & SiteSettings
	pnpm db:seed

db-studio: ## Open Prisma Studio GUI
	pnpm db:studio

##@ Quality & Verification
typecheck: ## Run TypeScript strict typecheck
	npx tsc --noEmit

lint: ## Run ESLint checks
	pnpm run lint

verify: ## Full CI verification (Prisma, TypeScript, ESLint, Build)
	npx prisma validate
	npx prisma generate
	npx tsc --noEmit
	pnpm run lint
	pnpm run build

##@ Docker — Development
dev-up: ## Build and start the development container (hot reload)
	$(COMPOSE_DEV) up --build -V -d
	@echo "Dev container running at http://localhost:$${PORT:-3005}"

dev-down: ## Stop and remove development containers
	$(COMPOSE_DEV) down

dev-logs: ## Stream development container logs
	$(COMPOSE_DEV) logs -f web

dev-shell: ## Open shell inside development container
	$(COMPOSE_DEV) exec web sh

##@ Docker — Production
prod-up: ## Build and start the standalone production container
	$(COMPOSE_PROD) up --build -d
	@echo "Production container running at http://localhost:3000"

prod-down: ## Stop and remove production containers
	$(COMPOSE_PROD) down

prod-logs: ## Stream production container logs
	$(COMPOSE_PROD) logs -f web

prod-health: ## Check production /api/health endpoint
	curl -fsS http://localhost:3000/api/health && echo ""

##@ Maintenance
clean: ## Remove .next cache and temporary build artifacts
	rm -rf .next
