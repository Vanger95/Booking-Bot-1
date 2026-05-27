# Contributing to BooklyAI

Thank you for your interest in contributing. This document explains how the project is structured and how to get changes in.

## Getting started

1. Fork the repository and clone your fork.
2. Copy `.env.example` to `.env` and fill in the required values (at minimum `DATABASE_URL` and the Clerk keys).
3. Install dependencies: `pnpm install`
4. Push the database schema: `pnpm --filter @workspace/db run push`
5. Start both services (see the README for the commands).

## Project structure

```
artifacts/api-server/   Express 5 API — routes, middleware, lib helpers
artifacts/bookly-ai/    React + Vite frontend — pages, components
lib/api-spec/           OpenAPI 3.1 spec (source of truth for the API contract)
lib/api-client-react/   Generated React Query hooks (do not edit by hand)
lib/api-zod/            Generated Zod schemas (do not edit by hand)
lib/db/                 Drizzle ORM schema and migrations
```

## Workflow

### API changes

1. Update the OpenAPI spec at `lib/api-spec/openapi.yaml` first.
2. Run codegen to regenerate client hooks and Zod schemas:
   ```bash
   pnpm --filter @workspace/api-spec run codegen
   ```
3. Implement the route in `artifacts/api-server/src/routes/`.
4. Use the generated Zod schema to validate inputs.

### Database changes

1. Edit the schema files in `lib/db/src/schema/`.
2. In development, push changes directly:
   ```bash
   pnpm --filter @workspace/db run push
   ```
3. Before merging to main, generate a migration file:
   ```bash
   pnpm --filter @workspace/db run generate
   ```
   Commit the migration file alongside your schema change.

### Frontend changes

- Pages live in `artifacts/bookly-ai/src/pages/`.
- Shared UI components are in `artifacts/bookly-ai/src/components/ui/` (shadcn-style).
- Use the generated hooks from `@workspace/api-client-react` — do not write `fetch` calls by hand.
- Keep to British English in all user-facing copy.
- No emojis in the UI.

## Before opening a pull request

- Run the full typecheck: `pnpm run typecheck`
- Make sure both dev servers start cleanly.
- Keep commits focused — one logical change per commit.

## Code style

- TypeScript strict mode is enabled across all packages.
- `pnpm run typecheck` must pass with zero errors.
- Use `req.log` for logging inside route handlers; use the `logger` singleton elsewhere.
- Never `console.log` in server code.

## Questions

Open a GitHub Discussion or file an issue.
