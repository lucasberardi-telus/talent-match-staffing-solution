# 0001 — Stack

Status: accepted, except the database line, which [0005](0005-database-access-prisma.md) proposes to replace. Verified: yes.

## Decision

- Frontend: Next.js (App Router) + TypeScript.
- Backend: NestJS + TypeScript, Jest.
- Database: SQLite first, Postgres later. Superseded if [0005](0005-database-access-prisma.md) is accepted: it proposes Postgres from the start, as the TMSS-14 ticket owner asked.
- Two separate npm packages, no monorepo tooling.

## Why

The team chose a basic, common stack. The spike docs proposed Flask; this decision replaces that.

## Consequences

- Backend modules follow Nest conventions (module per feature).
- The spike's Python parts (sync worker, matcher) are now TypeScript. Re-check any spike detail that assumed Python.
- Database and access library: proposed in [0005](0005-database-access-prisma.md) (Postgres, Prisma).
