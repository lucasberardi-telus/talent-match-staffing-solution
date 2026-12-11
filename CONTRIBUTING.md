# Contributing

These are repository defaults for human and AI-assisted work. They do not settle
open product or architecture decisions.

## Delivery and Git

- Work from a roadmap story with acceptance criteria. Record blocking decisions
  separately; do not implement a proposed value as an agreed rule. Until a board
  exists, coordinate with the initiative lead.
- Keep each PR focused on one outcome. Separate unrelated refactors and generated
  files where practical; explain necessary supporting changes.
- New branches are named `TMSS-<ticket_number>` after their real TMSS ticket,
  with no prefix or description, for example `TMSS-15`. Never invent a ticket
  number; ask for it when it is unknown. Dependabot's generated branches are the
  exception.
- Use the PR's actual target branch; do not infer it from the current checkout
  or impose a new branching model. Do not rewrite shared history without agreement.
- Use the [commit conventions](docs/conventions/commits.md) and the
  [PR conventions](docs/conventions/pull-requests.md).
- Preserve other contributors' changes. Review the staged diff and secret/data
  exposure before committing. Do not include local investigation files just
  because they are untracked.

## Code and dependencies

- Prefer straightforward code and the smallest useful abstraction. Follow the
  chosen stack's idioms once established; do not prescribe a framework now.
  Prefer readable code over clever compression or fewer lines.
- Use domain terms in names. Name behavior, not implementation trivia. Comments
  explain constraints and reasons, not what the code already says.
- Keep business rules separate from Salesforce access and AI-provider calls.
  Validate external inputs and model outputs before using them.
- Keep ownership explicit according to the [project rules](docs/rules/project.md).
  Do not turn research table names or technology suggestions into accepted design.
- Add dependencies only for a concrete need. Explain their purpose, maintenance
  and security implications; keep secrets outside code and configuration examples.
- Update docs and tests with the change. Do not introduce hooks or CI requirements
  until the corresponding tooling exists and the team adopts them.

## Verification

Choose evidence before implementing: what behavior changes, what must remain
true, and how the repository can demonstrate both.

- For a bug, reproduce it and add a regression test when feasible.
- Test business rules with deterministic, synthetic fixtures, including missing
  data, boundaries and failure cases. Do not assert invented business thresholds.
- Test external integrations at their contracts and failures. Keep live-service
  checks separate and run them only with approved access and data.
- For access or privacy changes, test both permitted behavior and forbidden
  disclosures, including direct API access and free-text explanations.
- For matching, verify requirement consistency, evidence handling, validated
  output and cost limits once approved. A successful API call is not proof of
  recommendation quality.
- Run focused checks during development and the available repository-wide checks
  before delivery. Report commands and outcomes, plus blocked or omitted checks.

For documentation-only changes, check accuracy against sources, relative links,
templates and whitespace. There is currently no application test suite. Once
tooling exists, put the canonical install, format, lint, test and build commands
in [README.md](README.md).

## Security and privacy

Follow the [project data and AI rules](docs/rules/project.md#ai-and-confidential-information)
before handling data or using an external tool. Research exports require a privacy
review before committing or sharing, even if already staged. Use synthetic
evidence for development; approved integration access does not authorize every
destination or purpose.

If sensitive information is exposed, stop distributing it and notify the project
lead and Security through approved channels. Rotate exposed credentials; merely
deleting a file does not remove it from Git history. Do not paste the material
into an issue or attempt unapproved history rewrites.

## Documentation and decisions

Prioritize readability and understanding over word count. Write naturally and
precisely, using the words needed to explain the idea without filler, repetition
or detours. Do not cut essential context or use telegraphic prose just to be
brief. Prefer a coherent paragraph when a list would fragment the explanation.

Use ubiquitous language: define unfamiliar concepts once and keep the chosen
term without synonyms. Explain user impact before technical mechanics. Link the
canonical explanation rather than repeating it across documents.

Write for the artifact's reader, not as an assistant reporting what it edited.
Introduce a concept before relying on it; expand an unfamiliar identifier with
its meaning and link its source when available. A brief reminder in a standalone
section is useful when it saves the reader a search, but it is not another rule set.

Separate verified behavior, prototype behavior, proposed changes and unknowns.
Identify where figures and examples come from; label synthetic or illustrative
material. Explain a constraint through what would go wrong without it. If the
proposal does not solve a problem, state that limitation rather than presenting
the problem as a promised benefit or inventing a mitigation.

Use sentence-case headings and concrete verbs. Avoid inflated vocabulary,
unexplained shortcuts such as “simply” or “seamlessly,” filler openings and closers,
and technical mechanics the reader does not need. Preserve the author's intentional
word choices and removals. Necessary privacy warnings and approval boundaries
are not filler.

For substantial writing, use the [writing method](.agents/skills/tmss-writing/SKILL.md):
check evidence, establish the explanation's order, draft the body before the summary,
then read the result without prior context. The summary appears first in the finished
document. Short messages need a proportionate check, not a four-agent workflow.

Before delivering text, check that:

- The reader can understand the action, its reason and its effects without the chat.
- Concepts and identifiers are explained before use; isolated sections remain readable.
- Claims, figures and examples have sources, and proposals do not sound approved.
- The solution addresses its stated motivation; remaining problems are explicit.
- Terms, prose, examples and diagrams agree; necessary context survived the edit.
- Relevant diagrams were checked in rendered form, or the limitation is stated.

Keep diagrams focused and labeled with established domain terms. For ADRs, use UML
only when it clarifies the explanation; separate Current and Target when combining
them would obscure the change. Choose the diagram type that explains the behavior,
not a fixed layout regardless of content.

Use the [README index](README.md#project-documentation) to identify each topic's
owning document. Keep one glossary, one decision register and one set of project
rules. Short workflow explanations may link to those sources; they must not create
alternate rules or parallel status tables. Update the owning source and affected
links when a fact changes, not the unchanged historical exports.

Mark proposed numbers and business behavior as proposals with a source and related
decision. Record verified Salesforce mappings with evidence in discovery, not as
facts copied from the spike. Preserve CU, D and ADR identifiers; they are not Jira
ticket keys. Record an owner's confirmed answer and date before changing a decision
status, and flag conflicting names or approvals instead of guessing.

Use an [ADR](docs/conventions/adrs.md) for a consequential architecture decision,
not every implementation detail. Plans belong in stories or a separately requested
implementation plan. Update open decisions only after the responsible owner
confirms them; do not claim an approval on their behalf.
