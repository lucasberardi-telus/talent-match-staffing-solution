# Resource request matching (MVP P2)

Status: blocked until Security approves the LLM provider. See [0003-llm-matching.md](../design-docs/0003-llm-matching.md).

## Goal

For each open Resource Request, show ranked candidates. For each person, show the best open requests.

## Rules

- Match shown as a band, for example "80–90%".
- Requests can be sorted by opportunity probability (25, 50, 75, 90%). Probability is never shown to employees.
- Per candidate: verdict per requirement with evidence, interest fit, confidence, short summary.
- Results can be `stale` (budget reached) or `needs_review` (validator failed). Show both clearly.
