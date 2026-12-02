# Commit conventions

Use this subject format:

```text
TMSS-<ticket_number>: <description>
```

Replace `<ticket_number>` with the actual TMSS ticket number. Never invent one;
ask for the ticket if it is unknown. Write a concise English description of the
change, preferably imperative, with no trailing period. Make it naturally readable,
not a cryptic set of keywords. Aim for 72 characters, but do not sacrifice meaning
to fit that guideline. Do not add Conventional Commit types or scopes.

Use an optional body to explain the reason, important constraints or breaking
changes and their migration. For a revert, identify the reverted commit.

Commit one coherent change. Before committing, review `git diff --cached` and
stage explicit paths. Never include secrets, exports or unrelated changes.
AI assistants prepare messages but create commits only when authorized.

Pull request titles use the same subject format; see the
[PR conventions](pull-requests.md).
