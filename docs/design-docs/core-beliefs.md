# Core beliefs

1. **The repo is the memory.** If a decision, rule or spec is not in the repo, agents cannot see it. Write it down.
2. **Short entry, deep links.** `AGENTS.md` is a map. Detail lives one link away.
3. **One owner per field.** Salesforce owns availability; the app owns workflow.
4. **Salesforce is read-only.** The app never writes to PSA.
5. **Privacy by design.** Personal data stays out of LLM calls and out of employee views.
6. **Code decides, the LLM judges.** Code freezes requirements, filters, validates and caches. The LLM only produces the score.
7. **Check by machine.** A rule that a tool can check gets a check. A rule only in prose goes stale.
8. **Small, boring, replaceable.** Plain libraries, no message broker, SQLite until Postgres is needed.
