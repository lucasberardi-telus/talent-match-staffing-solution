# 0001 — Stack

Status: accepted. Verified: yes.

## Decision

- Frontend: Next.js (App Router) + TypeScript.
- Backend: NestJS + TypeScript, Jest.
- Database: SQLite first, Postgres later.
- Two separate npm packages, no monorepo tooling.

## Why

The team chose a basic, common stack. The spike docs proposed Flask; this decision replaces that.

## Consequences

- Backend modules follow Nest conventions (module per feature).
- The spike's Python parts (sync worker, matcher) are now TypeScript. Re-check any spike detail that assumed Python.
- Database access library: proposed in [0005](0005-database-access-prisma.md) (Prisma).
