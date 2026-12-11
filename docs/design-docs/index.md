# Design docs

One file per decision. Add a row when you add a file. Status: `accepted`, `proposed`, or `rejected`. "Verified" says if the decision was checked against real code or the real Salesforce org.

| Doc | Status | Verified |
|---|---|---|
| [core-beliefs.md](core-beliefs.md) | accepted | n/a |
| [0001-stack.md](0001-stack.md) | accepted | yes (scaffold builds and tests pass; database line under review in 0005) |
| [0002-salesforce-read-only-mirror.md](0002-salesforce-read-only-mirror.md) | accepted | no (Connected App not approved) |
| [0003-llm-matching.md](0003-llm-matching.md) | proposed | no (Security approval pending) |
| [0004-ui-components-shadcn.md](0004-ui-components-shadcn.md) | accepted | yes (frontend builds with it) |
| [0005-database-access-prisma.md](0005-database-access-prisma.md) | proposed | partly (not yet run on a real Postgres server) |
