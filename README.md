# Aduragbemeee — Official Gospel Artist Platform

Official digital platform for **Minister Aduragbemi Adekoya (Aduragbemeee)**, engineered and managed on retainer by **0906 Technologies**.

## Architecture
- **Framework**: Next.js 15 (App Router, Standalone Output) + React 19 + TypeScript
- **Styling & Theme**: Tailwind CSS v4 with Smart Theme Architecture (`System`, `Dark Ink #061C1C`, `Light Bone #F3EEE3`)
- **Database**: Prisma ORM (SQLite for local dev, 1-line switch to PostgreSQL for production)
- **Authentication & RBAC**: HTTP-only signed JWT cookies (`AGENCY_ADMIN` for 0906 Technologies, `ARTIST_MANAGER` for artist team) + `AuditLog`
- **Payments & Multi-Currency**: Global currency switcher (`NGN ₦`, `USD $`, `GBP £`, `EUR €`) with Paystack-ready API (`/api/payments/partnership` & `/api/store/orders`)

## Local Development
```bash
cp .env.example .env
pnpm install
npx prisma db push && npx prisma generate
pnpm db:seed
pnpm dev
```

## Docker Workflows
- **Development (Hot Reload)**:
  ```bash
  docker compose up --build
  ```
- **Production (Standalone Non-Root Container + Healthcheck)**:
  ```bash
  docker compose -f docker-compose.prod.yml up -d --build
  ```
- **Healthcheck Probe**: `GET /api/health`

## Git & CI/CD Workflow (0906 Technologies)
- `main` — Production branch (protected; deployable via tagged releases `v1.0.0`)
- `develop` — Staging / integration branch
- `feat/*`, `fix/*`, `chore/*` — Short-lived feature branches merged via Pull Request
- **CI (`.github/workflows/ci.yml`)**: Automatically validates Prisma schema, runs `tsc --noEmit`, ESLint, and `next build` on every PR.
- **CD (`.github/workflows/docker-release.yml`)**: Automatically builds and pushes multi-stage Docker images to `ghcr.io` on `v*.*.*` tags.
