# 0003 — LLM matching

Status: proposed. Verified: no. Blocked until Security approves sending personal data to the LLM provider.

## Pipeline

1. Turn Resource Request Notes + Role Description into requirements `{id, text, kind: must|nice, weight}`. Cache per request version.
2. Hard filters. Skip fully utilized and pending-departure people.
3. Broad skill recall, about 40 candidates.
4. Cheap model triage, 40 to 8.
5. Strong model scores the 8: verdict per requirement (`met|partial|missing`) with evidence, `overall_pct`, `interest_fit`, `confidence`, summary.
6. Validator: strict schema, evidence must point to fields that were sent, recompute the weighted % (met=1, partial=0.5, missing=0). A gap over 10 points means retry, then `needs_review`.

## Rules

- Temperature 0, versioned prompt and rubric, cache keyed by hashes.
- Daily budget USD 10, then show `stale` results.
- Sent to the LLM: Salesforce IDs, skill ratings, role, availability window, interests, requirements. Never names, emails, pay, holds or probability. Redact free text first.
- UI shows bands (for example "80–90%"), not exact numbers.

## Rejected

Scoring in code only, the native Match Resources, strong model on every pair (about USD 2,000 cold), embeddings.
