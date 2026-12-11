# 0005 — Database access: Prisma

Status: proposed (2026-12-09, from Jira TMSS-14, which names Prisma; needs the team's agreement). Verified: yes (migrations apply to SQLite and the integration tests pass).

## Decision

- Use [Prisma](https://www.prisma.io) for the schema and migrations in `backend/`. The schema is `backend/prisma/schema.prisma`; migrations are SQL files in `backend/prisma/migrations/`, committed and applied in order.
- The database stays SQLite, as [0001](0001-stack.md) decided. The connection is `DATABASE_URL`, read in `backend/prisma.config.ts`.
- Model fields are camelCase in TypeScript and snake_case in the database (`@map`), so plain SQL and the `sf_id` join key read the same as in [ARCHITECTURE.md](../../ARCHITECTURE.md#data-ownership).
- Table names show the owner. Salesforce mirror tables start with `sf_` and are written only by the sync worker ([0002](0002-salesforce-read-only-mirror.md)). No table mixes mirror fields with app-owned workflow fields.
- Rules Prisma cannot express, such as `CHECK` constraints, are written by hand in the migration SQL and covered by a test.

## Why

Prisma gives one schema file and plain SQL migrations. The schema file carries over to Postgres, but the committed migrations are SQLite-specific: Postgres needs a new migration history and rewritten `CHECK`s. The ticket for the base data model chose it.

## Alternatives

- **TypeORM.** Common with NestJS, but its migrations are TypeScript classes and schema sync in development hides drift.
- **Plain SQL with `node:sqlite`.** No dependency, but no migration runner or typed client.

## Consequences

- New dev dependency: `prisma` (the command-line tool). The runtime client (`@prisma/client` plus a SQLite driver adapter, which Prisma 7 needs) is not added yet; add it with the first code that reads or writes a table.
- `prisma` and `@prisma/engines` run install scripts, and the second downloads engine binaries from `binaries.prisma.sh`, outside the lockfile's integrity check. This happens on every `npm ci`, CI included. Whether CI should cache or pin the engines is open.
- SQLite has no list columns and no UUID type. `id` is text holding a UUID, and list fields such as skills are JSON arrays. Both change type when Postgres arrives.
- SQLite forbids subqueries in `CHECK`, so a JSON array's element types are not checked in the database; the writer validates them.
- [The generated schema](../generated/db-schema.md) must be regenerated after each migration.
