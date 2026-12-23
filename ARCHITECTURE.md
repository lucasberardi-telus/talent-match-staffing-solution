# Architecture

Top-level map. Details live in [docs/design-docs/index.md](docs/design-docs/index.md).

## Today (built)

- `frontend/` — Next.js route skeleton with placeholder pages except `/bench`, which renders a read-only table from `GET /bench` on the server, shadcn/ui themed with TELUS tokens, and the top bar. See [docs/FRONTEND.md](docs/FRONTEND.md).
- `backend/` — NestJS with a global config module, `GET /health`, and `GET /bench`, which reads `sf_employee` through the Prisma client. CORS allows `FRONTEND_URL`.
- `backend/prisma/` — Postgres schema and migrations with one mirror table, `sf_employee`. The API only reads it. Locally, `npm run db:seed` fills it with invented employees until the sync worker exists. Local Postgres: `docker-compose.yml` at the repository root. See [0005](docs/design-docs/0005-database-access-prisma.md) and the [generated schema](docs/generated/db-schema.md).

## Target (planned, not built)

```
Scheduler / refresh button
        |
   Sync worker  --(read-only SOQL)-->  Salesforce PSA (Certinia)
        |
        v
   Database (Postgres)
     - SF mirror tables   (written only by sync)
     - App tables         (written only by the API/UI)
     - Match results      (written only by the matcher)
        |
   Matcher (requirements -> shortlist -> triage -> score -> validator -> cache)
        |
   NestJS API  -->  Next.js web UI
```

Other systems: Google sign-in (four company domains), Anthropic Claude API for matching (off until Security approves), in-app notifications through an outbox table (no message broker).

## Data ownership

| Group | Written by | Examples |
|---|---|---|
| SF mirror (`sf_*`) | sync worker only | contact, skill rating, assignment, project, opportunity, resource request, bench snapshot |
| App tables | API/UI only | bench entry, comments, interests, extensions, holds, overrides, audit events |
| Derived | matcher only | requirement set, match result, LLM usage |

Rule: Salesforce wins on availability facts; the app wins on workflow. Join by `sf_id`.

## Layering (backend)

One Nest module per feature. Dependencies point one way: controller → service → repository. Sync, matcher and notifications are separate modules and never write each other's tables. Add a lint or test that enforces this when the first two modules exist.

## Employee view (Phase 2)

Separate routes under `/api/employee/*` with server-side role checks. Employees see generalized roles only. See [docs/SECURITY.md](docs/SECURITY.md).
