# BooklyAI

A multi-business appointment and booking SaaS platform for UK small businesses. Business owners sign up, create their profile, define services and availability, then share a public booking link. Customers book appointments without any account.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000, proxied at `/api`)
- `pnpm --filter @workspace/bookly-ai run dev` — run the frontend (Vite, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind v4 + Wouter routing + Clerk auth
- API: Express 5 with Clerk middleware
- DB: PostgreSQL + Drizzle ORM (`lib/db`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema.ts` — Database schema (businesses, services, availability, bookings)
- `lib/api-spec/openapi.yaml` — OpenAPI 3.1 spec (source of truth for API contract)
- `lib/api-client-react/src/generated/` — Generated React Query hooks + TypeScript types
- `lib/api-zod/src/generated/` — Generated Zod schemas
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/bookly-ai/src/pages/` — React page components
- `artifacts/bookly-ai/src/components/` — Shared UI components
- `artifacts/bookly-ai/src/index.css` — Theme (teal primary, Tailwind v4)

## Architecture decisions

- **Contract-first API**: OpenAPI spec drives all types, hooks, and validation — never write API types manually
- **Orval codegen**: `mode: "single"` to avoid type collision; `lib/api-zod` re-exports from generated output only
- **Clerk auth via proxy**: `@clerk/express` middleware; frontend uses `publishableKeyFromHost` to resolve key dynamically
- **Public booking flow**: No auth required — customers book via `/book/:slug`, slots computed from availability + service duration
- **requireAuth export**: Defined in `businesses.ts`, re-exported and imported by other route files to avoid circular deps

## Product

- **Landing page** (`/`): Marketing landing page for BooklyAI
- **Pricing page** (`/pricing`): Three-tier pricing (Starter/Pro/Business)
- **Auth** (`/sign-in`, `/sign-up`): Clerk-powered with branded appearance
- **Onboarding modal**: Shown on first sign-in when no business exists
- **Dashboard** (`/dashboard`): Stats, today's appointments, recent bookings
- **Services** (`/dashboard/services`): CRUD for services with price/duration
- **Availability** (`/dashboard/availability`): Per-day toggle + start/end time
- **Bookings** (`/dashboard/bookings`): Full list with status filter + confirm/cancel/complete actions
- **Settings** (`/dashboard/settings`): Business profile + booking URL with copy button
- **Public booking** (`/book/:slug`): 3-step flow — service → date/time → customer details
- **Booking confirmation** (`/book/:slug/confirm`): Summary page after booking submitted

## User preferences

- No emojis in UI
- Professional, clean aesthetic — deep teal primary (`183 100% 20%`)
- UK-focused (GBP prices, UK date formats, European timezones default to Europe/London)

## Gotchas

- After codegen, `lib/api-zod/src/index.ts` is regenerated — it must only contain `export * from "./generated/api"` (no manual type exports)
- `requireAuth` is exported from `businesses.ts` and imported by other route files
- Vite `BASE_URL` includes a trailing slash — strip it with `.replace(/\/$/, "")` before use in URL construction
- Clerk `routerPush`/`routerReplace` receive full paths including basePath — strip it before passing to wouter's `setLocation`
- Demo seed data is under `slug = 'smith-co-hair'` with `clerk_user_id = 'demo_clerk_user'`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
