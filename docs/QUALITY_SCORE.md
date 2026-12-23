# Quality score

Grade each area A–F. Update it when you change an area. Gaps go to [the debt tracker](exec-plans/tech-debt-tracker.md).
The automated checks that guard these grades follow the team's [CI practice](process.md#ci).

| Area | Grade | Gap |
|---|---|---|
| Backend scaffold | B | No layer checks yet |
| Frontend scaffold | B | Route skeleton, TELUS-themed shadcn/ui; placeholder pages only; no frontend tests; TELUS fonts pending licence |
| Docs | B | New; check script pending first run |
| Salesforce sync | F | Not started; fields unverified |
| Bench view | D | Read-only table of `sf_employee` with seeded sample data; no filters, views or real data yet |
| Matching | F | Not started; blocked by Security |
| Auth and roles | F | Not started |
| Tests | C | Health endpoint and the `sf_employee` migration only |

Last reviewed: 2026-11-26.
