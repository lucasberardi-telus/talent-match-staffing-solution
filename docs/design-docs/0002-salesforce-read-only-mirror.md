# 0002 — Salesforce read-only mirror

Status: accepted. Verified: no. The Connected App is not approved, so every object and field below is an unverified guess.

## Decision

A sync worker reads Salesforce PSA (Certinia, `pse__` prefix) with read-only SOQL, on a schedule and on demand. It writes mirror tables (`sf_*`). The app never writes to Salesforce.

## Objects we expect to read (unverified)

Contact (person), `pse__Skill_Certification_Rating__c` (skills 1–3), `pse__Resource_Request__c`, Opportunity, `Bench_Snapshot__c` (weekly, 7 categories), `pse__Assignment__c`, `pse__Proj__c`.

## Rules

- Mirror tables are written only by sync. App tables are written only by the API.
- Join by `sf_id`.
- The UI shows a banner when the last sync is over 24 hours old.

## Open

Connected App approval, field check, sharing rules by region, Resource Request to Opportunity link. On 2026-12-10 the objects above, except `Bench_Snapshot__c` and Opportunity, were found in the full sandbox through a staff login; the [PSA reference](../references/salesforce-psa.md) has the evidence. The integration user's access remains unchecked. A Salesforce tool set is available in some agent sessions and can check real fields before approval.
