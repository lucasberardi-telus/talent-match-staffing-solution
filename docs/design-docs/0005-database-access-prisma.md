# 0005 — Database: Postgres, accessed with Prisma

Status: proposed (2026-12-09, from Jira TMSS-14, which names Prisma; updated 2026-12-11, when the ticket owner asked for Postgres instead of SQLite; needs the team's agreement). Verified: partly (lint, type check and the offline schema checks pass; the migration and its integration test have not yet run on a real Postgres server, only on Prisma's local development server, which is Postgres compiled to WebAssembly).

## Decision

- The database is Postgres. Once accepted, this replaces "SQLite first" in [0001](0001-stack.md). Local development uses the Postgres container in `docker-compose.yml` at the repository root; CI uses the same image as a service container.
- Use [Prisma](https://www.prisma.io) for the schema and migrations in `backend/`. The schema is `backend/prisma/schema.prisma`; migrations are SQL files in `backend/prisma/migrations/`, committed and applied in order.
- The connection is `DATABASE_URL`, read in `backend/prisma.config.ts`.
- Model fields are camelCase in TypeScript and snake_case in the database (`@map`), so plain SQL and the `sf_id` join key read the same as in [ARCHITECTURE.md](../../ARCHITECTURE.md#data-ownership).
- Table names show the owner. Salesforce mirror tables start with `sf_` and are written only by the sync worker ([0002](0002-salesforce-read-only-mirror.md)). No table mixes mirror fields with app-owned workflow fields.
- Rules Prisma cannot express, such as `CHECK` constraints, are written by hand in the migration SQL and covered by a test.

## Why

The ticket owner for TMSS-14 asked for Postgres. Starting on Postgres avoids a second migration history later: SQLite migrations do not carry over, and SQLite has no list, UUID or exact decimal column types, so the first table already needed JSON text and workarounds in `CHECK`s. The cost is a database server for local work and CI, which a container covers.

Prisma gives one schema file and plain SQL migrations. The ticket for the base data model chose it.

## Alternatives

- **SQLite first, Postgres later** (the plan in [0001](0001-stack.md)). No server to run, but a second migration history and type changes when Postgres arrives.
- **TypeORM.** Common with NestJS, but its migrations are TypeScript classes and schema sync in development hides drift.
- **Plain SQL with a Postgres driver.** One small dependency, but no migration runner or typed client.

## Consequences

- New dev dependency: `prisma` (the command-line tool). The runtime client (`@prisma/client` plus the Postgres driver adapter, which Prisma 7 needs) is not added yet; add it with the first code that reads or writes a table.
- `prisma` and `@prisma/engines` run install scripts, and the second downloads engine binaries from `binaries.prisma.sh`, outside the lockfile's integrity check. This happens on every `npm ci`, CI included. Whether CI should cache or pin the engines is open.
- Developers need Docker, or another Postgres, to run `npm run db:migrate` and the integration tests. The integration test fails, rather than skips, when no Postgres is reachable, so the pre-push hook needs it too.
- The integration test applies the migrations to a throwaway schema on the `DATABASE_URL` server and drops it afterwards. Its drift check compares that migrated schema with `schema.prisma`, so it needs no shadow database. `npm run db:migrate` (`prisma migrate dev`) creates its own shadow database, so the database user needs permission to create databases; the local container's user has it.
- The Postgres image is pinned by digest in `docker-compose.yml` and in the CI workflow. Dependabot does not update it.
- [The generated schema](../generated/db-schema.md) must be regenerated after each migration.
