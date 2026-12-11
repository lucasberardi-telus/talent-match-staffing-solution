# Architecture

Top-level map. Details live in [docs/design-docs/index.md](docs/design-docs/index.md).

## Today (built)

- `frontend/` — Next.js route skeleton with placeholder pages, shadcn/ui themed with TELUS tokens, and the top bar. See [docs/FRONTEND.md](docs/FRONTEND.md).
- `backend/` — NestJS with a global config module and `GET /health`. CORS allows `FRONTEND_URL`.
- `backend/src/salesforce/contracts/` — TypeScript types for the Salesforce REST responses the sync will read, keeping Salesforce's field names. Synthetic responses for tests live in `backend/test/fixtures/salesforce/`. Types only: nothing calls Salesforce yet. The fields and their nullability were checked against the full sandbox's metadata; see [docs/references/salesforce-psa.md](docs/references/salesforce-psa.md).

## Target (planned, not built)

```
Scheduler / refresh button
        |
   Sync worker  --(read-only SOQL)-->  Salesforce PSA (Certinia)
        |
        v
   Database (SQLite now, Postgres later)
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

In PSA an employee is a `Contact` record marked as a resource: Certinia's documentation says so, and in the full sandbox's metadata the `pse__Resource__c` lookups point to Contact. The app's integration user and production are not yet checked ([reference](docs/references/salesforce-psa.md)).

## Layering (backend)

One Nest module per feature. Dependencies point one way: controller → service → repository. Sync, matcher and notifications are separate modules and never write each other's tables. Add a lint or test that enforces this when the first two modules exist.

## Employee view (Phase 2)

Separate routes under `/api/employee/*` with server-side role checks. Employees see generalized roles only. See [docs/SECURITY.md](docs/SECURITY.md).
