# 4FEXELLENCE

Hospitality platform for 4FEXELLENCE — a **gym** (v1) and a **hotel** (v2) under one monorepo.
Each product ships two Next.js apps: a customer-facing web app and a staff/admin dashboard.

## Status

**Milestone 0 — Foundation** complete: monorepo, shared packages, app shells, design tokens,
CI workflow, docker-compose for local services. No features yet.

See [`docs/plan.md`](#) (or the plan file in `~/.claude/plans/`) for the full Gym v1 roadmap.

---

## Stack

| Layer | Choice |
|---|---|
| Frontend / Backend | Next.js 15 (App Router), React 19, TypeScript strict |
| DB | Postgres + Prisma |
| Auth | Auth.js v5 (credentials + Google later) |
| Payments | Paystack (Africa) |
| Email | Resend (Mailpit locally) |
| Observability | Sentry |
| Styling | **Tailwind for layout primitives + CSS Modules for component visuals** — see [the convention](#styling-convention) |
| Build | pnpm workspaces + Turborepo |
| CI | GitHub Actions |

---

## Repository layout

```
apps/
  gym-web/        Customer site (signup, plans, classes, profile)
  gym-admin/      Staff dashboard (members, check-ins, payments)
  hotel-web/      (v2)
  hotel-admin/    (v2)
packages/
  db/             Prisma schema + shared client
  ui/             Shared component primitives (Button, Card, Input, …)
  auth/           NextAuth v5 base config + role helpers
  payments/       Paystack client + webhook verifier
  email/          Resend templates
  brand/          Design tokens (colors, type, motion) → CSS custom properties
  config/         Shared eslint, tsconfig, tailwind preset
```

---

## Prerequisites

- **Node.js** 20.11+ (we pin via `.nvmrc`)
- **pnpm** 9.12+ (the repo declares `packageManager` in root `package.json`)
- **Docker Desktop** — for local Postgres + Mailpit
  Install via `brew install --cask docker` on macOS, then launch Docker once.

> Docker isn't installed yet on this machine. Install it before running
> `docker compose up` in the setup steps below.

---

## Local setup

```bash
# 1. install deps
pnpm install

# 2. start local services (Postgres on 5432, Mailpit UI on 8025)
docker compose up -d

# 3. set up env files (one per app)
cp packages/db/.env.example packages/db/.env
cp apps/gym-web/.env.example apps/gym-web/.env.local
cp apps/gym-admin/.env.example apps/gym-admin/.env.local

# 4. generate Prisma client + apply schema
pnpm db:generate
pnpm db:migrate   # creates the first migration

# 5. seed an admin user (admin@4fexellence.local)
pnpm --filter @4fx/db run seed

# 6. run both apps in parallel
pnpm dev
#   gym-web    → http://localhost:3000
#   gym-admin  → http://localhost:3001
```

---

## Common commands

| Command | What it does |
|---|---|
| `pnpm dev` | Run all apps in parallel via Turbo |
| `pnpm build` | Build all apps |
| `pnpm typecheck` | tsc --noEmit across the workspace |
| `pnpm lint` | ESLint across the workspace |
| `pnpm test` | Vitest unit tests |
| `pnpm test:e2e` | Playwright (gym-web) |
| `pnpm db:migrate` | Prisma migrate dev |
| `pnpm db:studio` | Prisma Studio |
| `pnpm format` | Prettier --write |

Run any command in a single workspace: `pnpm --filter @4fx/gym-web dev`.

---

## Styling convention

Pure Tailwind class-soup is **not** the convention here. The split is:

- **Tailwind** is for layout primitives only: `flex`, `grid`, `gap-*`, `p-*`, `mt-*`,
  responsive breakpoints. Nothing visual.
- **CSS Modules** (co-located `Component.module.css`) own everything visual:
  color, typography, hover/focus states, animations.
- All visual values come from CSS custom properties defined in
  [`packages/brand/src/tokens.css`](packages/brand/src/tokens.css) — read with
  `var(--color-brand)`, `var(--text-2xl)`, `var(--motion-base-dur)`, etc.

If you find yourself writing a Tailwind class string longer than ~6 utilities for
non-layout concerns, extract it to a CSS Module.

---

## Environment variables

Each app has its own `.env.local`. The full reference lives in the per-app
`.env.example` files. Required for local dev:

- `DATABASE_URL` — Postgres connection string
- `NEXTAUTH_SECRET` — at least 32 random characters (`openssl rand -base64 32`)
- `NEXTAUTH_URL` — usually `http://localhost:3000` (web) or `:3001` (admin)
- `PAYSTACK_PUBLIC_KEY` + `PAYSTACK_SECRET_KEY` — from your Paystack test dashboard

Optional locally:
- `RESEND_API_KEY` — leave blank and emails log to console
- `NEXT_PUBLIC_SENTRY_DSN` — leave blank in dev

---

## Build sequence (Gym v1)

1. **M0 Foundation** ✅ — monorepo, shared packages, app shells, CI
2. **M1 Member signup + profile** — User model, signup/login, profile editor, landing page final
3. **M2 Subscription plans + Paystack** — Plan / Subscription / PaymentEvent models, admin CRUD, customer checkout, webhook handler, email
4. **M3 Check-in (QR + manual)** — CheckIn model, member QR generator, admin scanner
5. **M4 Classes & trainers** — Class / Trainer / ClassBooking models, admin scheduler, customer booking UI
6. **M5 Reports & polish** — Admin reports, empty states, Lighthouse pass, launch

Hotel v2 follows the same monorepo and reuses every shared package.
