---
name: tmss-create-pr
description: Use when asked to open, create or publish a TMSS pull request. Checks scope, data safety, docs and the commit gate, then commits, pushes and opens the PR only with the user's go-ahead.
---

# TMSS create PR

Read the repository-root `AGENTS.md`, `CONTRIBUTING.md`,
`docs/conventions/commits.md` and `docs/conventions/pull-requests.md`. Resolve
paths from the project root, not this skill directory. Those documents are the
canonical rules; this skill only orders the checks. Use `tmss-commit` for the
commit and `tmss-pr-description` for the description, or read their `SKILL.md`
files under `.agents/skills/` when the client cannot load project skills.

Stop and report at the first failed check. Do not work around a failure, weaken
a check or skip one to get the PR open.

1. **Target and ticket.** Confirm the current branch is not `main` and follows
   the branch naming in CONTRIBUTING. Establish the PR's actual target branch;
   do not infer it from the checkout. Ask for the real TMSS ticket number if it
   is unknown; never invent one. Check that `gh auth status` succeeds and that
   no open PR already exists for the branch (`gh pr view`).
2. **Scope.** Inspect `git status`, the branch commits and the diff from the
   merge base with the target, plus uncommitted and untracked files. Separate
   the requested change from other work, local investigation files and
   unrelated edits. Agree with the user on the explicit paths to include.
   Suggest a split when the change has more than one outcome.
3. **Data and secrets.** Review every included file for secrets, `.env` files,
   keys, real employee or client data, spreadsheet or report exports, and raw
   HTML exports. Synthetic fixtures only. Check that no included code writes to
   Salesforce, sends names, emails, pay, holds or opportunity probability to an
   LLM, or runs LLM code without its off switch. Any hit stops the PR.
4. **Docs in sync.** For each changed area, check the docs that describe it:
   `ARCHITECTURE.md`, the `docs/` file for that area, `docs/QUALITY_SCORE.md`,
   and the index of any folder that gained a doc (for example a new design doc
   in `docs/design-docs/index.md`). Fix a doc the change made wrong, or report
   it. Check that no open product decision is presented as approved.
5. **Gate.** Run the full gate listed in `AGENTS.md` (frontend, backend and
   docs, including the docs check tests), from each package folder. Before the
   frontend build, make sure `pnpm run dev` is stopped
   (`docs/FRONTEND.md` explains why); if it is running, ask the user to stop it
   instead of skipping the build. Record each command and its result. A failure
   stops the PR, even when it predates the change: report it and ask.
6. **Commit.** Follow `tmss-commit`: stage only the agreed explicit paths,
   review `git diff --cached`, and use `TMSS-<ticket_number>: <description>`.
   Commit only with the user's authorization. Never amend, rebase or rewrite
   pushed history without it.
7. **Description.** Follow `tmss-pr-description` with the repository template.
   Use the commit subject format for the title. Put the gate results from step 5
   under "How to test", and anything unrun or blocked under its limitations.
8. **Confirm.** Show the user the title, target branch, included files, gate
   results and full description. Ask whether to open it as a draft. Wait for an
   explicit yes: pushing and opening a PR are visible to the team.
9. **Publish.** Push with `git push -u origin <branch>`; never force-push. Open
   the PR with `gh pr create --base <target> --title <title> --body-file <file>`,
   adding `--draft` if agreed. Write the body file outside the repository. Do
   not merge, enable auto-merge or request reviewers unless asked.

Report the PR URL, the checks run with their results, and every concern that
needs human confirmation. Write the PR in English and talk to the user in their
language.
