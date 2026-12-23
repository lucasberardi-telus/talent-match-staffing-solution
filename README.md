# Talent Match Staffing Solution

Proposed internal staffing app that brings Salesforce information and staffing
context together. It shows which employees are on the bench (without a current
assignment) and, later, gives explainable employee recommendations for Resource
Requests (RRs). Recruiters make the staffing decisions.

This repo holds a Next.js web app and a NestJS API. Both are scaffolding only:
the database has one table and no code uses it; no Salesforce, auth or LLM
code yet.

## Project documentation

Each topic has one source of truth. Update its owning document; elsewhere, link
to it rather than copying its contents.

- [Overview](tmss-project-overview.md): context, glossary, user workflows, status, scope and approvals.
- [Project rules](docs/rules/project.md): domain boundaries, data handling and safeguards.
- [Roadmap](talent-match-roadmap.md): epics, acceptance criteria, CU references and D decisions.
- [Discovery](talent-match-initiative.md): information to verify, proposals and unanswered questions.
- [Architecture decisions](docs/adr/README.md): decision records and template.

## Supporting investigation

- [Spike](<Spike Bench Match.html>): technical hypotheses, including unverified Salesforce mappings.
- [C4](<C4 Talent Match.html>): original system and container views.
- [Original proposal](<Propuesta Talent Match.html>): historical idea.
- [Prototype](<Talent Match · Flujos y pantallas.html>): illustrative screens, not a working app.

These exports remain unchanged as evidence. Their phase labels, numbers, roles,
stack and model choices do not override current rules or approved decisions.
The safety of the prototype's sample names still needs review before sharing.

## Development setup

### Folder layout

```
frontend/           Next.js app (App Router, TypeScript), runs on port 3000
backend/            NestJS API (TypeScript, Jest), runs on port 3001
docker-compose.yml  local Postgres for the backend, port 5432
```

Two separate npm packages, no monorepo tooling. Run commands inside each folder.

### Requirements

- Docker with Compose, for the local Postgres in `docker-compose.yml`. Any
  other Postgres works too: point `DATABASE_URL` at it.
- Node.js 26, the current LTS. It is pinned in `.nvmrc`: `nvm use` reads it,
  and CI uses the same file. `@types/node` follows the same major version.
- npm

### Backend

```bash
docker compose up -d    # from the repository root: local Postgres on port 5432
cd backend
cp .env.example .env    # PORT, FRONTEND_URL, DATABASE_URL
npm install
npm run db:migrate      # applies migrations to the local Postgres
npm run build && npm run db:seed   # fills sf_employee with invented employees (local only)
npm run start:dev       # http://localhost:3001/health -> {"status":"ok"}; /bench -> the seeded employees
npm run lint
npm run typecheck
npm run format:check    # Prettier, without rewriting files (npm run format fixes)
npm test                # unit tests
npm run test:integration  # API tests in-process, and migration tests that need Postgres running
npm run build           # output in dist/
```

`docker compose down` stops Postgres and keeps its data; `docker compose down -v`
also deletes the data volume.

### Full stack in containers

Runs Postgres, the migrations and development seed, the API and the frontend
from their container images, the way a host runs them. Needs Docker or Podman.

```bash
docker compose --profile app up --build    # http://localhost:3000/bench
docker compose --profile app down          # add -v to drop the database volume
```

With Podman, use `podman compose` instead. Plain `docker compose up -d` still
starts only Postgres, for working on the apps with `npm run start:dev` and
`npm run dev`.

### Frontend

```bash
cd frontend
cp .env.example .env.local    # NEXT_PUBLIC_API_URL, API_URL
npm install
npm run dev                   # http://localhost:3000
npm run lint
npm run typecheck             # generates Next.js route types, then runs tsc
npm run build
```

Use `npm run typecheck`, not `npx tsc`: it explicitly selects TypeScript 7.
Lint and the build's type check use TypeScript 6.

Start the backend first so the frontend can reach the API.

### Docs check

```bash
node scripts/check-docs.mjs
node --test 'scripts/*.test.mjs'   # quoted so Node, not the shell, expands the glob
```

Do not treat technology suggestions in the research as settled decisions beyond
what is already scaffolded here.

## Quality gates

A change passes automated checks at five tiers on its way from a developer's
machine to a release. Fast checks run first, so a mistake is caught where it is
cheapest to fix. The tiers follow the team's recorded
[CI practice](docs/process.md#ci).

| Tier | When it runs | What it runs | Blocks |
|---|---|---|---|
| Pre-commit hook | every `git commit`, once enabled | type check, format check, lint and unit tests of the staged packages; secrets scan | the commit |
| Pre-push hook | every `git push`, once enabled | the full repository gate from [AGENTS.md](AGENTS.md#layout-and-commands) | the push |
| Pull request (CI) | every pull request | every check below, plus SAST, SCA and workflow lint | the merge, once branch protection is on |
| Deployment (CD) | every push to `main` | CI again, then a tag and a GitHub Release | the release |
| Drift | Mondays 09:00 UTC | dependency audit and outdated report | nothing |

### Git hooks

The hooks live in `.githooks/` and their logic in `scripts/git-hooks/`. They are
off in a fresh clone. Enable them once per clone, and install
[gitleaks](https://github.com/gitleaks/gitleaks) for the secrets scan:

```bash
git config core.hooksPath .githooks
brew install gitleaks        # other systems: https://github.com/gitleaks/gitleaks#installing
```

The **pre-commit** hook looks at the staged paths and runs only what they need,
stopping at the first failure and naming the check and package:

| Staged paths | Checks |
|---|---|
| `backend/**` | `typecheck`, `format:check`, `lint`, `test` |
| `frontend/**` | `typecheck`, `lint` (the frontend has no formatter yet) |
| `scripts/**` | `node --test 'scripts/*.test.mjs'` |
| any `*.md` | `node scripts/check-docs.mjs` |
| always | `gitleaks git --pre-commit --staged --redact --verbose` |

The checks run on the files in your working tree, not only on the staged
version, and lint covers the whole package. Builds and integration tests wait
for pre-push so the commit stays under a minute. Without gitleaks installed, the
hook fails and says how to install it.

The **pre-push** hook runs the whole repository gate, whatever changed: frontend
lint, type check and build; backend lint, format check, type check, unit tests,
integration tests and build; the docs check and its tests. The integration
tests need the local Postgres running (`docker compose up -d`).

To skip a hook for one operation, pass `--no-verify` to `git commit` or
`git push`. CI runs the same checks again on the pull request. To turn the hooks
off, run `git config --unset core.hooksPath`.

### Pull request checks

Every pull request runs one workflow, `ci`. Its workflows come in three layers,
and the file name tells them apart:

- **Entry facades** (`ci.yml`, `cd.yml`, `drift.yml`) are the only workflows
  with real triggers. They decide what runs in parallel and what waits, and
  `ci.yml` reports the verdict.
- **Group facades** (`ci-*.yml`, `cd-release.yml`) each cover one concern and
  only call building blocks.
- **Building blocks** (`check-*`, `release-*`, `drift-*`) each hold exactly one
  job that does one thing, so each check is its own status and fails on its own.

The groups run in two stages. Stage 2 starts only after both stage-1 groups
pass, so a static mistake stops the run before the slower jobs use Actions
minutes.

| Stage | Group | Building blocks (in parallel) |
|---|---|---|
| 1 | `code-quality` | `check-frontend-lint`, `check-frontend-typecheck`, `check-backend-lint`, `check-backend-format`, `check-backend-typecheck` |
| 1 | `repo-checks` | `check-docs`, `check-scripts-tests`, `check-workflows` (actionlint), `check-secrets` (gitleaks) |
| 2 | `tests` | `check-backend-unit-tests`, `check-backend-integration-tests` |
| 2 | `builds` | `check-frontend-build`, `check-backend-build` |
| 2 | `security` | `check-sast` (Semgrep), `check-frontend-dependency-audit`, `check-backend-dependency-audit` |

The dependency audits fail on high or critical advisories in production
dependencies and list lower ones in the log. Statuses nest by layer on the pull
request, for example `ci / code-quality / check-backend-lint / …`, so a red group
leads straight to the failing check. A new push to the same pull request cancels
the run it supersedes. Every workflow uses the Node version in `.nvmrc`, through
the shared setup action in `.github/actions/setup-package/`.

The run ends with one status, **`ci / CI passed`**. It succeeds only when all
five groups succeeded; a failed, cancelled or skipped group makes it fail. It is
the one check to require before merging, so renaming a group or a block never
breaks branch protection. Branch protection is not on yet. A repo admin turns it
on like this:

1. Let `ci` run once on any pull request, so GitHub knows the check's name.
2. Open the repository's **Settings → Branches**, and add a branch protection
   rule for `main` (or **Settings → Rules → Rulesets** for a ruleset targeting
   `main`).
3. Turn on **Require status checks to pass before merging**, search for
   `CI passed` and add it.
4. Save the rule.

### Releases

Every merge to `main` that passes its checks is released, and no one chooses a
version by hand. On each push to `main`, `cd.yml` runs the whole `ci` workflow
on that commit. Only if it passes does it call `cd-release.yml`, whose `tag` job
creates a tag and a GitHub Release of the same name. Each merge gets its own
run: nothing waits behind another merge or replaces it, so every green merge is
tagged and released, even when several land close together. Rerunning a run
whose release already exists leaves that release alone.

The version is `v<YYYY.MM.DD>-<short sha>`: the commit's committer date as a UTC
day, and the commit's first seven characters, for example `v2026.12.02-357bafc`.
It sorts by date and is unique per commit, so two merges on one day get two
releases. Because the date comes from the commit, a rerun produces the same tag.
It comes from `scripts/release-version.mjs`. GitHub generates the release notes
from the merged pull requests since the previous release tag in the commit's
history. Their titles carry the `TMSS-<n>` keys, so each release lists its work
items. If two merges are tagged at almost the same moment, the later release can
list the earlier one's pull request as well.

After the tag, `release-publish.yml` builds the `frontend` and `backend`
container images for that tag, scans both with Trivy (a fixable high or critical
vulnerability fails the run, and nothing is pushed), then pushes both to
`ghcr.io/telus/talent-match-staffing-solution/{frontend,backend}:<tag>`. It
needs no repository settings: `GITHUB_TOKEN` with `packages: write` is enough.
Accepted exceptions go in `.trivyignore`, each with a reason. You can rerun it
by hand from the Actions tab for an existing tag.

Two later steps exist as placeholder building blocks. They don't run
automatically, need no repository settings, and fail with a message when run by
hand from the Actions tab, so a green run is never mistaken for the real step:

| Placeholder | Input | What makes it real |
|---|---|---|
| `release-acceptance-tests.yml` | commit sha | An end-to-end suite: user journeys run against a copy of the app started inside the runner. It runs **before** the tag, so nothing untested is released. |
| `release-deploy.yml` | release tag | A Security-approved host with Postgres, which runs the migrations and the images `release-publish.yml` pushed (TMSS-16). |

`cd-release.yml` already holds the wiring as a commented-out template: the
`acceptance` job, a `needs: acceptance` line on `tag`, and `deploy`. To wire a
step, make its placeholder real and uncomment its lines in `cd-release.yml`;
`cd.yml` changes only if the step needs a permission its `release` job doesn't
grant yet. Once wired, publishing and deploying
are the only queued steps. Each runs one at a time and is never cancelled
mid-run, and a newer release replaces an older one that is still waiting, so
production goes to the newest tested release rather than working through a
backlog.

### Scheduled drift checks

`drift.yml` runs on Mondays at 09:00 UTC, and by hand from the Actions tab. It
audits all dependencies of each package, development ones included, and lists
outdated dependencies. A failure marks only that scheduled run; it never blocks
a pull request or a release. Dependabot (`.github/dependabot.yml`) opens weekly
version-update pull requests for both packages and for the GitHub Actions used
here, waiting seven days after a release before proposing it.

## Contributing and AI assistance

Start with [CONTRIBUTING.md](CONTRIBUTING.md). It covers delivery, code, tests,
security and documentation, with dedicated conventions for
[commits](docs/conventions/commits.md),
[pull requests](docs/conventions/pull-requests.md) and
[ADRs](docs/conventions/adrs.md).

### AI setup

[AGENTS.md](AGENTS.md) is the shared AI entry point. It directs assistants to the
canonical conventions; Markdown links alone do not automatically load those files.

Project skills live in `.agents/skills/<name>/SKILL.md`:

- `tmss-writing`: review evidence, order the explanation and check readability.
- `tmss-commit`: prepare or review a commit and its message.
- `tmss-pr-description`: prepare a reviewer-focused PR description.
- `tmss-create-pr`: check scope, data, docs and the gate, then commit, push and open a PR.
- `tmss-adr`: draft or review an architecture decision record.

Skills reference the canonical conventions instead of duplicating them. Their
project-prefixed names avoid collisions with generic user skills. OpenCode discovers
AGENTS.md and `.agents/skills` without project configuration and loads skills on
demand. Request one by name, for example `@tmss-adr`, and check the client's skill
list for availability. Other clients may require explicitly reading or loading
the files; automatic discovery is not universal. Claude Code looks in
`.claude/skills`, a symlink to `.agents/skills`, so both clients read the same
files. On Windows, Git creates the symlink only with `core.symlinks` enabled;
otherwise ask the assistant to read the `SKILL.md` file.

The writing method is adapted from
[fsodano/writing-skills](https://github.com/fsodano/writing-skills). It retains our
domain terms, commit format, ADR structure and explicit decision-owner approval.
No remote skill catalog or upstream agent configuration is enabled.

This setup changes no models, providers, permissions, plugins, custom agents or
global settings. The git hooks and CI checks are described in
[Quality gates](#quality-gates). See the official OpenCode
[instructions](https://opencode.ai/docs/instructions/) and
[skills](https://opencode.ai/docs/skills) documentation.
