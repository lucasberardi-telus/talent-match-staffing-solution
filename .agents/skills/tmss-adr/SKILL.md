---
name: tmss-adr
description: Use when asked to draft, revise or review a TMSS architecture decision record. Not for implementation plans or resolving unconfirmed product decisions.
---

# TMSS ADR

Load `tmss-writing` first, or read `.agents/skills/tmss-writing/SKILL.md` when the
client cannot load project skills. Apply its method with this ADR convention.

Read the repository-root `AGENTS.md`, `CONTRIBUTING.md`, `docs/conventions/adrs.md`,
`docs/adr/README.md`, `docs/adr/template.md` and the relevant project sources.
Resolve paths from the project root, not this skill directory.

1. Establish the problem, real impact example, proposed solution, owner,
   constraints and evidence. Ask for missing facts instead of inventing them.
2. Inspect existing ADRs and select the next unused number when creating one.
   Identify prior decisions to reference and any decision that would be superseded.
3. Draft using the canonical convention and template. They own the Summary,
   Impact, Current vs Target structure, ubiquitous language, UML guidance and
   implementation-considerations boundary; do not maintain another rule set here.
4. Check evidence, readability, consistent terms and recorded approval before
   changing status. No owner acceptance means Proposed, not Accepted.

When asked to create a record, use the template and update the ADR index. When
replacing an accepted decision, preserve it and link the superseding record in
both directions. For review-only requests, return findings without editing.
