# Talent Match Staffing Solution

Proposed internal staffing app that brings Salesforce information and staffing
context together. It shows which employees are on the bench (without a current
assignment) and, later, gives explainable employee recommendations for Resource
Requests (RRs). Recruiters make the staffing decisions.

This repo holds a Next.js web app and a NestJS API. Both are scaffolding only:
no database, Salesforce, auth or LLM code yet.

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
frontend/   Next.js app (App Router, TypeScript), runs on port 3000
backend/    NestJS API (TypeScript, Jest), runs on port 3001
```

Two separate npm packages, no monorepo tooling. Run commands inside each folder.

### Requirements

- Node.js 20.19+ or 22.12+ (built with Node 24)
- npm

### Backend

```bash
cd backend
cp .env.example .env    # PORT, FRONTEND_URL
npm install
npm run start:dev       # http://localhost:3001/health -> {"status":"ok"}
npm run lint
npm test                # unit tests
npm run test:e2e        # e2e tests
npm run build           # output in dist/
```

### Frontend

```bash
cd frontend
cp .env.example .env.local    # NEXT_PUBLIC_API_URL
npm install
npm run dev                   # http://localhost:3000
npm run lint
npm run build
```

Start the backend first so the frontend can reach the API.

### Docs check

```bash
node scripts/check-docs.mjs
node --test 'scripts/*.test.mjs'   # the quotes matter on Node 24
```

No CI pipeline exists yet. Do not treat technology suggestions in the research
as settled decisions beyond what is already scaffolded here.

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
- `tmss-adr`: draft or review an architecture decision record.

Skills reference the canonical conventions instead of duplicating them. Their
project-prefixed names avoid collisions with generic user skills. OpenCode discovers
AGENTS.md and `.agents/skills` without project configuration and loads skills on
demand. Request one by name, for example `@tmss-adr`, and check the client's skill
list for availability. Other clients may require explicitly reading or loading
the files; automatic discovery is not universal.

The writing method is adapted from
[fsodano/writing-skills](https://github.com/fsodano/writing-skills). It retains our
domain terms, commit format, ADR structure and explicit decision-owner approval.
No remote skill catalog or upstream agent configuration is enabled.

This setup changes no models, providers, permissions, plugins, custom agents or
global settings. Hooks and CI enforcement can be added once the team workflow is
settled. See the official OpenCode
[instructions](https://opencode.ai/docs/instructions/) and
[skills](https://opencode.ai/docs/skills) documentation.