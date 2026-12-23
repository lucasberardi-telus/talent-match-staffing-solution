# Synthetic Salesforce responses

Invented REST API responses shaped like the
[contracts](../../../src/salesforce/contracts/psa-records.ts), for building and
testing the sync without Salesforce. Every value is made up: names say
"Synthetic", emails use `example.test`, and every ID has `SYN` after its
three-character prefix. Do not add real or anonymized records here; the
[project rules](../../../../docs/rules/project.md#ai-and-confidential-information)
explain why.

The response shape follows Salesforce's documentation and the fields follow the
sandbox's metadata; see the [PSA reference](../../../../docs/references/salesforce-psa.md).
Picklist values such as "2 - Synthetic Mid" are invented: only the number of
values was read from the sandbox. Unlike the sandbox, where approval status and
years of experience are always empty, some fixture ratings fill them so code that
reads them has something to type-check.

| File | Cases it covers |
|---|---|
| `resource-contacts.page-1.json`, `resource-contacts.page-2.json` | One query split over two batches (`done`, `nextRecordsUrl`); an employee with no email, title, manager, role or practice; an inactive resource; a manager who is not a resource; an active employee (Echo) with no skill ratings and no assignments |
| `resource-contacts.projection.json` | A query selecting only some fields: unselected fields are absent, not `null` |
| `resource-requests.json` | An RR with no project yet (`pse__Project__r` is `null`); a held RR; a staffed RR linked to its assignment; an open end date; a fractional `pse__SOW_Hours__c`; a status the documented picklist does not list |
| `assignments.json` | Scheduled, closed and tentative assignments; a tentative one with null schedule dates; overlapping scheduled assignments for one employee, one at 20% |
| `projects.json` | Active projects; an inactive project with no dates, stage or organization |
| `skill-ratings.json` | Ratings on a three-value scale, matching the sandbox's picklist size; an expired certification; no rating at all |
| `empty-result.json`, `count-result.json` | A query with no records; a `SELECT COUNT()` |
| `error-invalid-field.json`, `error-invalid-session.json` | A query naming a field the org does not have; an expired session |
