# Tech debt tracker

Add a row when you leave something known-wrong behind. Remove it when fixed.

| # | Debt | Where | Added |
|---|---|---|---|
| 1 | Frontend uses ESLint 9, backend uses ESLint 10 | `frontend/`, `backend/` | 2026-11-25 |
| 3 | Database (Postgres) and access library (Prisma) proposed ([0005](../design-docs/0005-database-access-prisma.md)) but not accepted; the migration has not yet run on a real Postgres server | `backend/` | 2026-11-26 |
| 4 | Frontend has no formatter, so no format check runs on it | `frontend/` | 2026-12-02 |
| 5 | Branch protection not enabled: `ci / CI passed` is not required before merge yet (needs a repo admin) | repo | 2026-12-02 |
| 6 | Critical advisory in the dev dependency `cross-spawn` (both packages; `npm audit fix` available). The weekly drift audit is red until a small PR of its own fixes it | `frontend/`, `backend/` | 2026-12-02 |
| 7 | The semgrep, gitleaks, actionlint and Postgres container images are pinned by digest, and Dependabot does not update them: bump them by hand (Postgres in `docker-compose.yml` and the CI workflow together) | `.github/workflows/`, `docker-compose.yml` | 2026-12-02 |
| 8 | High advisory in `effect`, pulled in by the dev dependency `prisma` 7.10.1 (through `@prisma/config`). Production audit is clean; the weekly drift audit reports it | `backend/` | 2026-12-09 |
| 9 | The `node:26-slim` base image (both Containerfiles) and the Trivy image (`release-publish.yml`) are pinned by digest, and Dependabot does not update them: bump them by hand. The runtime stages run `apt-get upgrade`, so OS fixes newer than the digest still land, at the cost of less reproducible builds | `backend/Containerfile`, `frontend/Containerfile`, `.github/workflows/release-publish.yml` | 2026-12-11 |
