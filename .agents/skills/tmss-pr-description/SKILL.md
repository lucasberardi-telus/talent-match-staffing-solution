---
name: tmss-pr-description
description: Use when asked to write, revise or review a TMSS pull request description.
---

# TMSS PR description

Load `tmss-writing` first, or read `.agents/skills/tmss-writing/SKILL.md` when the
client cannot load project skills. Apply its method with the repository PR template.

Read the repository-root `AGENTS.md`, `docs/conventions/pull-requests.md` and
`.github/pull_request_template.md`. Resolve paths from the project root, not
this skill directory. Keep the template's headings; omit empty optional sections.

Prioritize readability and understanding. Explain the change naturally with the
words and context needed, without filler, repetition or telegraphic shortcuts.

1. Establish the actual PR target and inspect the branch diff from its merge
   base. Read substantive changes and branch commits. Inspect local uncommitted
   work separately; do not present it as already part of the remote PR.
2. Read the existing PR, review feedback and real ticket when available. If
   access is unavailable, use local evidence and state the limitation.
3. Explain the concrete problem and user impact for a reviewer outside the
   ticket. Point to meaningful review areas and identify skimmable generated
   files or moves. Do not narrate the diff file by file.
4. Include observed checks and results. Mark unrun suggestions and unknowns
   explicitly. Link README setup rather than duplicating it. Flag unrelated
   scope, privacy concerns and unsupported claims.

Return one fenced Markdown block ready to paste, followed by concerns requiring
human confirmation. Write the body in English and surrounding notes in the
user's language. Do not create or edit a remote PR, commit or push unless asked.
