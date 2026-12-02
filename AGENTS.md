# Talent Match Staffing Solution

Internal tool for the Digital Agency staffing team. It replaces the bench spreadsheet: it shows who is available and, later, scores how well people match open Resource Requests (RRs). Pilot: Argentina.

Status: scaffolding only. No database, Salesforce, auth or LLM code yet.

This file is a map. Read the deeper doc only when your task needs it. If it is not in this repo, it does not exist for you: write it down here.

## Where to look

| Need | Read |
|---|---|
| Code layout, layers, who writes which data | [ARCHITECTURE.md](ARCHITECTURE.md) |
| What the product does, screen by screen | [docs/product-specs/index.md](docs/product-specs/index.md) |
| Why we chose X (decisions, core beliefs) | [docs/design-docs/index.md](docs/design-docs/index.md) |
| Current and finished work plans | [docs/PLANS.md](docs/PLANS.md) |
| Known debt | [docs/exec-plans/tech-debt-tracker.md](docs/exec-plans/tech-debt-tracker.md) |
| Frontend rules | [docs/FRONTEND.md](docs/FRONTEND.md) |
| UI look and feel | [docs/DESIGN.md](docs/DESIGN.md) |
| Security and personal data | [docs/SECURITY.md](docs/SECURITY.md) |
| Reliability, sync, budgets | [docs/RELIABILITY.md](docs/RELIABILITY.md) |
| Who the users are, product priorities | [docs/PRODUCT_SENSE.md](docs/PRODUCT_SENSE.md) |
| How good each area is today | [docs/QUALITY_SCORE.md](docs/QUALITY_SCORE.md) |
| Generated files (DB schema) | [docs/generated/](docs/generated/README.md) |
| Outside tools and APIs | [docs/references/](docs/references/README.md) |

## Layout

- `frontend/` — Next.js (App Router) + TypeScript. Port 3000.
- `backend/` — NestJS + TypeScript. Port 3001.
- Two separate npm packages, no monorepo tooling. Run commands inside each folder.

## Commands (npm)

- frontend: `npm run dev`, `npm run lint`, `npm run build`
- backend: `npm run start:dev`, `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build`, `npm run format`
- docs: `node scripts/check-docs.mjs` (its tests: `node --test 'scripts/*.test.mjs'`; the quotes matter on Node 24)

Gate before any commit: frontend lint + build; backend lint, test, test:e2e, build; docs check. All must pass.

## Hard rules

- Salesforce is read-only. The app never writes to it.
- No data field has two owners. Salesforce owns availability facts; the app owns workflow.
- Never send names, emails, pay, holds or opportunity probability to an LLM. LLM code stays behind an off switch until Security approves.
- Salesforce object and field names are unverified guesses until the Connected App is approved. Say so when you use one.
- Never write secrets to the repo. Copy `.env.example` to `.env`.

## Working rules

- TypeScript strict. No `any` without a comment saying why.
- Test first for backend logic. Small modules, one job each.
- Plain English in code, comments and docs. Short sentences.
- Do not commit or push unless asked. Work on a branch, never on `main`.
- When a change makes a doc wrong, fix the doc in the same change.
- When a review or bug shows a rule is missing, add it to the right doc. If a tool can check it, add the check.
