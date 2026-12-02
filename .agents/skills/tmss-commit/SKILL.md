---
name: tmss-commit
description: Use when asked to prepare, review, split or create TMSS commits or commit messages.
---

# TMSS commit

Load `tmss-writing` first, or read `.agents/skills/tmss-writing/SKILL.md` when the
client cannot load project skills. Keep the writing check proportionate to a message.

Read the repository-root `AGENTS.md`, `CONTRIBUTING.md` and
`docs/conventions/commits.md`. Resolve paths from the project root, not this
skill directory. Those documents are the canonical rules.

Make the message naturally readable and precise. Remove filler, not the words
needed to understand the change; clarity takes priority over length guidelines.

1. Inspect the branch, working tree, staged diff and relevant unstaged changes.
   Distinguish user-owned changes from the requested scope.
2. Check that the proposed commit is coherent and contains no sensitive data,
   generated noise or unrelated investigation. Suggest splits when necessary.
3. Use `TMSS-<ticket_number>: <description>` with the actual ticket number and
   a concise English description. If the ticket is unknown, ask for it; do not
   invent a number or fall back to Conventional Commits. Add a reason or
   breaking-change explanation in the body only when warranted.
4. Report checks actually run and any unresolved concern. Do not infer success
   from a plausible message or clean whitespace alone.

For message-only requests, return the proposed message without Git writes. If
the user authorized a commit, stage only agreed explicit paths, review the
staged diff, and commit. If unrelated changes are already staged, stop and
resolve scope first. Do not push, amend or rewrite history without authorization.
