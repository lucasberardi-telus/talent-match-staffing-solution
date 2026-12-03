# Pull request conventions

Write the description for a reviewer who has never seen the ticket. Explain
why the change exists, where review matters and how its claims were checked.
Use the [commit subject format](commits.md) for the title, especially when it
becomes a squash commit: `TMSS-<ticket_number>: <description>`. Link the actual
ticket and related PRs when available; never invent keys. Dependabot's
version-update PRs are the one exception: they keep their generated titles.

Use the [repository template](../../.github/pull_request_template.md):

- **Why:** the concrete problem and user impact, then how the change addresses it.
- **What to review:** the important behavior or decisions and where to inspect
  them. Identify generated files, fixtures or moves the reviewer can skim.
- **How to test:** exact commands or manual steps, outcomes and limitations.
  Link the README for setup; distinguish executed checks from suggested ones.
- **Risks and follow-up:** meaningful compatibility, privacy, rollout or blocking
  concerns. Remove this section when it adds nothing.

Keep verification actionable: the relevant check and result, not raw logs, timing
dumps or a tool transcript. The description should explain why the change matters;
include implementation detail only when it helps the reviewer assess that claim.

Prioritize a natural explanation the reviewer can follow without rereading.
Use only the words needed, but keep the context required to understand the change.
Aim for one screen when practical; clarity matters more than that length guideline.
Define unfamiliar terms and reuse their names. Avoid a file-by-file changelog,
filler, repetition or AI-generation signatures.
For a set of related additions, use a small inventory table only when it helps
review. Explain unavoidable scope expansion; split unrelated work.

Only claim what the diff and observed evidence support. Do not call a result
faster, safer, deterministic or approved without supporting evidence. Put
unverified assumptions and checks requiring human confirmation in plain view.
Screenshots and examples must use synthetic, non-confidential information.

## AI-assisted preparation

1. Read the current branch, working tree, existing PR and ticket if accessible.
2. Establish the actual base: use the existing PR's target, otherwise the agreed
   target or remote default. Inspect other refs without switching checkout.
3. For committed branch work, inspect the diff from the merge base and branch
   commits. Inspect staged/unstaged work separately and label it; do not describe
   local-only changes as already included in a PR.
4. Read the substantive changes, not just the diff stat. Keep the template's
   headings and omit sections with no useful content.
5. Return a ready-to-paste Markdown description, followed by any concerns the
   description cannot fix. Do not create or edit the remote PR unless requested.

A description is not verification. Before merging, review the substantive diff,
the available check results, unresolved approvals and any required migration.
