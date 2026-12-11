# Salesforce PSA (Certinia)

The app reads Salesforce PSA, Certinia's professional services package. Its
objects and fields carry the `pse__` namespace prefix. Our org can hide package
fields from the integration user, add its own custom fields (no prefix, ending
in `__c`) and change picklist values, so package documentation tells us what may
exist, not what we will get. This page records both, and says which is which.

The objects and fields the app's contracts name exist in our full sandbox, with
the types recorded below. This was checked on 10 December 2026 with the
[discovery script](#verifying-against-the-org) (REST API v68.0), through a staff
member's own Salesforce login and the Salesforce CLI. No record was read: the
evidence is describe metadata and aggregate counts only.

Two things remain unverified. The app's integration user does not exist yet (its
Connected App is not approved, see
[access dependencies](../../tmss-project-overview.md#access-and-approval-dependencies)),
and its field access may differ from a staff member's. And the sandbox is a copy:
production may differ, although the managed package is the same.

## Evidence levels

Each statement below is labelled with one of these sources.

| Label | Source | What it proves |
|---|---|---|
| Sandbox | The discovery script's report from the full sandbox, 2026-12-10, v68.0 | The object or field exists there, and a staff login can read it |
| REST docs | [Salesforce REST API Developer Guide](https://developer.salesforce.com/docs/platform/api-rest/guide/) | How every org's REST API responds |
| PSA docs | [Certinia PSA data dictionary 2026.3](https://help.certinia.com/TechnicalReference/2026.3/ProfessionalServicesAutomation/Schema/Contact.htm) | The object or field exists in the managed package |
| Spike | The [spike](../product-specs/spike-summary.md) | Someone expected this name; nothing more |

Sandbox evidence outranks PSA docs: where they disagree, this page follows the
sandbox and notes the difference.

## Objects

| App concept | Object | Evidence | Notes |
|---|---|---|---|
| Employee | `Contact` with `pse__Is_Resource__c = true` | Sandbox, PSA docs | Certinia's docs describe resources as Contacts, and in the sandbox `pse__Resource__c` on RRs, assignments and skill ratings is a lookup to Contact. Describing a `pse__Resource__c` object returned 404 for the staff login used, so no such object is exposed to it. Which resources belong to the pilot (Argentina) is not settled. |
| Resource Request (RR) | `pse__Resource_Request__c` | Sandbox | |
| Assignment | `pse__Assignment__c` | Sandbox | |
| Project, including placeholder projects | `pse__Proj__c` | Sandbox | Telling a placeholder project apart is an open product question. |
| Skill or certification | `pse__Skill__c` | Sandbox | Only `Name` checked. |
| Employee's skill rating | `pse__Skill_Certification_Rating__c` | Sandbox | |
| Skill an RR asks for | `pse__Resource_Skill_Request__c` | Sandbox | Not in the contracts. The sandbox holds only a few dozen; where most RRs record their skill requirements is still an open coverage question. |
| Opportunity | `Opportunity` | Standard object | Not in the contracts; not checked. |
| Weekly bench snapshot | `Bench_Snapshot__c` | Spike | Not checked. |

The fields the app expects to read from the first six objects, with the types and
nullability the sandbox reports, are listed in
[`psa-records.ts`](../../backend/src/salesforce/contracts/psa-records.ts). That
file is the single list; this page only records what needs explaining.

## Sandbox findings

Every field and parent read in the contracts exists in the sandbox, and both
parent reads (`pse__Project__r` and `pse__Skill_Certification__r`) point at the
expected objects. Where the sandbox differs from the PSA docs:

- **Nullability.** On `pse__Assignment__c`, `Name`, `pse__Resource__c` and
  `pse__Project__c` are nillable, and so is `Name` on `pse__Proj__c` and
  `pse__Skill__c`. Their measured empty rate rounds to 0%, which means fewer
  than 0.05% of the sandbox records the staff login could see; it does not
  prove that none is empty. The contracts type them as `| null` because the
  schema allows it.
- **Picklists.** The RR status has 7 values (6 documented), the project stage 5
  (6 documented), the assignment status 3, the skill rating 3 (5 plus "None"
  documented), the rating approval status 4 and the role picklists about 116 to
  117. Only the counts were read, not the values.
- **Types.** `pse__Percent_Allocated__c` is a `percent` on the RR but a `double`
  on the assignment. The assignment's `pse__Role__c` is a picklist. Assignment
  dates and `pse__Numerical_Rating__c` are formulas, as documented.

### Names from the spike

These are not in the package documentation. The contracts still leave them out;
adding them belongs to the sync work.

| Object | Field | Sandbox result |
|---|---|---|
| `Contact` | `Reports_To__c` | Missing. The standard `ReportsToId` lookup exists. |
| `Contact` | `Country__c` | Formula, text |
| `Contact` | `Contractor__c` | Checkbox |
| `pse__Skill_Certification_Rating__c` | `Skill_or_Certification_Name__c` | Text |
| `pse__Skill_Certification_Rating__c` | `Reviewed_by_Manager__c` | Checkbox |
| `pse__Skill_Certification_Rating__c` | `Date_Last_Reviewed__c` | Date and time |
| `pse__Resource_Request__c` | `pse__Notes__c` | Text area, filterable |
| `pse__Assignment__c` | `pse__Exclude_From_Time_Calculations__c` | Missing |
| `pse__Assignment__c` | `pse__Time_Excluded__c` | Checkbox |

Seniority, time zone and CV information still have no candidate field.

### How often fields are empty

Share of records where the field is `null`, over the whole sandbox, not only the
Argentina pilot, and only among records the staff login could see. Contacts are
counted only where `pse__Is_Resource__c = true`. Rates are rounded to one decimal
place, so 0% means fewer than 0.05%; record counts are rounded too.

Every candidate field that exists and is not a checkbox was measured; none was
skipped for being unfilterable. Measured fields not listed were empty in less
than 1% of records. Checkboxes are never `null` and were not measured, and
missing fields could not be.

| Object (records) | Field | Empty |
|---|---|---|
| Contact, resources (about 10,000) | `ReportsToId` | 3.3% |
| | `pse__Group__c` | 3.0% |
| | `pse__Resource_Role__c` | 1.7% |
| RR (about 24,000) | `pse__Notes__c` | 76.7% |
| | `pse__Resource__c` (Suggested Resource) | 67.1% |
| | `pse__Assignment__c` | 42.5% |
| | `pse__Staffer_Resource__c` (Resource) | 37.9% |
| | `pse__Project__c` | 26.7% |
| | `pse__Opportunity__c` | 22.2% |
| | `pse__Practice__c` | 13.9% |
| | `pse__Group__c` | 13.6% |
| | `pse__Region__c` | 1.4% |
| Assignment (about 230,000) | `pse__Resource_Request__c` | 93.9% |
| | `pse__Role__c` | 79.3% |
| Project (about 5,600) | `pse__Opportunity__c` | 26.1% |
| | `pse__Region__c` | 21.0% |
| | `pse__Group__c` | 12.3% |
| | `pse__Practice__c` | 1.6% |
| Skill rating (about 160,000) | `pse__Approval_Status__c` | 100% |
| | `pse__Years_Experience__c` | 100% |
| | `pse__Expiration_Date__c` | 99.3% |
| | `Date_Last_Reviewed__c` | 95.5% |
| | `pse__Rating__c`, `pse__Numerical_Rating__c` | 3.0% |
| RR skill request (a few dozen) | `pse__Minimum_Rating__c` | 61.0% |

Some consequences follow directly. Rating approval status and years of experience
carry no information in the sandbox, and the manager review date is mostly
empty. Few assignments link back to an RR, so the link cannot be relied on to
connect them. Few RRs carry structured skill requests. What these mean for
matching and the bench belongs to the open product decisions, not this page.

## Endpoints and queries

The sync needs three read-only REST API calls (REST docs). Nothing here writes.

| Call | Purpose |
|---|---|
| `GET /services/data/` | Lists the API versions the org supports. Needs no authentication. |
| `GET /services/data/vXX.X/sobjects/<Object>/describe` | Returns the object's fields with type, nillability and lookup targets. Used for verification, not for sync. |
| `GET /services/data/vXX.X/query?q=<SOQL>` | Runs a SOQL query. When the response has `done: false`, a `GET` of its `nextRecordsUrl` returns the next batch, until `done` is true. |

A batch holds up to 2,000 records. The `Sforce-Query-Options: batchSize=N` header
asks for 200 to 2,000, but Salesforce may return fewer, so the sync must follow
`nextRecordsUrl` rather than count records.

Each field list in the contracts is a SOQL `SELECT` clause, for example
`SELECT Id, Name, ... FROM pse__Assignment__c`. A dotted name such as
`pse__Project__r.Name` reads a field of the parent record. Which records to
select is not settled. Filtering Contacts on `pse__Is_Resource__c = true AND
pse__Is_Resource_Active__c = true` is an inference from the field names, not a
documented definition of the pilot's employees.

## Missing values

This is how an empty value reaches the sync. The [synthetic fixtures](../../backend/test/fixtures/salesforce/README.md)
reproduce each case.

- **Empty field.** A field named in `SELECT` is always present in the record,
  with `null` as its value. REST docs show this in record examples
  (`"LastActivityDate": null`), although no page states it for query responses.
- **Checkbox.** Never `null`; an unchecked box is `false`. So a `false`
  checkbox cannot distinguish "not set" from "no".
- **Empty lookup.** The ID field is `null` and the parent object
  (`pse__Project__r`) is `null` too, not an object of nulls. This is widely
  observed behavior; REST docs do not state it.
- **Empty child query.** A nested `SELECT` over child records returns `null`
  when there are none, otherwise a nested `{ totalSize, done, records }` object.
  Observed behavior, not documented. The contracts avoid child queries.
- **Missing or hidden field.** A field that does not exist, or that the
  integration user cannot read, does not come back as `null`: the whole query
  fails with `INVALID_FIELD` and HTTP 400. One wrong field name therefore stops
  that object's sync. REST docs list the error code; this case and its 400 status
  are observed behavior.
- **Unselected field.** A field left out of `SELECT` is absent from the record,
  not `null`. This happens when a query must drop a field the org lacks. The
  contracts' `PsaProjection` type and a separate fixture cover this case, so code
  cannot mistake "not asked for" for "empty".
- **No related records.** An employee with no skill ratings simply has no rows in
  the rating query. Nothing on the Contact says so; the sync can only notice the
  absence. That is missing evidence, not proof of missing skills.
- **No records.** `totalSize: 0` with an empty `records` array. For
  `SELECT COUNT()`, REST responses carry the count in `totalSize` with empty
  `records`; an older SOAP guide says `records` is null, so tolerate both.

Errors arrive as an array of `{ message, errorCode, fields? }` (REST docs), for
example `INVALID_FIELD`, `MALFORMED_QUERY` or `INVALID_SESSION_ID`. The `message`
can quote the query, so it must not reach logs unreduced.

## Quirks

- **IDs.** REST responses always return the 18-character ID; requests accept 15
  or 18 characters. Compare IDs in their 18-character form.
- **Dates and times.** A `date` is `YYYY-MM-DD` with no time zone. A `datetime`
  appears in documentation examples as `2011-12-16T17:44:07.000+0000`, an offset
  without a colon, while requests accept `+00:00` and `Z`. Parse all three.
- **Two "resource" fields on an RR.** `pse__Staffer_Resource__c` is labelled
  "Resource" and `pse__Resource__c` is labelled "Suggested Resource" (PSA docs).
  The name that sounds right is the suggestion.
- **Assignment dates.** `pse__Start_Date__c` and `pse__End_Date__c` on
  `pse__Assignment__c` are formulas over the assignment's schedule (PSA docs; the
  sandbox marks them as formulas). The sync can read them but cannot interpret
  them without knowing the schedule rules.
- **Rating scale.** The package documents `pse__Rating__c` as a picklist from
  "1 - Limited Exposure" to "5 - Expert", plus "None", and
  `pse__Numerical_Rating__c` as a number parsed from it. The sandbox picklist has
  3 values, which fits the 1 to 3 scale in the project's notes
  ([information to verify](../../talent-match-initiative.md#information-to-verify)).
  The values themselves were not read; confirm them with Recruiting before
  relying on them.
- **Project status.** `pse__Proj__c` has no `pse__Status__c`. Its lifecycle is
  `pse__Stage__c`; `pse__Project_Status__c` is a green, yellow or red health
  indicator.
- **Picklists.** The contracts' comments give the documented values and the
  sandbox's value count. The fields are typed as `string` because the counts
  already differ from the documentation.
- **Opportunity probability.** `pse__Opportunity_Probability__c` exists on the
  RR (PSA docs). The contracts leave it out; it must never reach an LLM
  ([project rules](../rules/project.md#ai-and-confidential-information)).

## Verifying against the org

[`scripts/salesforce-metadata.mjs`](../../scripts/salesforce-metadata.mjs) reads
the org's metadata; it produced the sandbox evidence on this page. Run it only
with access approved for this purpose. It checks every field and parent read in
the contracts, plus the spike names above, and a test fails if the contracts and
the script drift apart.

By default its output is safe to share for review, including with an approved AI
tool, because it holds no record content:

- It sends only `GET` requests under `/services/data/`, only to an HTTPS
  `*.salesforce.com` origin. With a token from the environment it uses Node's
  `fetch` with redirects refused, so the token cannot follow one to another host.
  With a Salesforce CLI login the CLI sends the request and manages the login
  and any redirects itself; the script does not control or verify that.
- It prints the API names, types, nillability, lookup targets and picklist value
  counts of the candidate fields only, plus how many other fields each object has.
  Labels, picklist values and other field names are left out, because a custom
  label or field name can name a client.
- With `--null-rates` it adds the record count and the share of `null` values per
  candidate field. Contacts are counted only where `pse__Is_Resource__c = true`,
  since most Contacts are not employees; the report marks that filter as not
  verified as the pilot's definition, and skips Contact rates if the field is
  missing. Below 10 records it reports neither the count nor any rate and sends
  no per-field query. Checkboxes get no rate, because they are never `null`.
- Every failure prints fixed text with at most an HTTP status and a Salesforce
  `errorCode`; never a response body, URL, CLI alias or credential. A refused
  login or permission (HTTP 401 or 403) stops the run with a non-zero exit, so
  it cannot be mistaken for objects that do not exist.

```bash
# Credentials stay in your shell, never in the repository or the command line.
SF_TARGET_ORG=<sf-cli-alias> node scripts/salesforce-metadata.mjs --null-rates > /tmp/psa-metadata.json
```

`SF_TARGET_ORG` uses a Salesforce CLI login (`sf org login web`). The CLI keeps
the token to itself (`sf org display` redacts it), so the script sends each `GET`
through `sf api request rest --method GET` and parses the response without
printing it. Alternatively set `SF_INSTANCE_URL` (the org's My Domain URL) and
`SF_ACCESS_TOKEN`. `--local-only-full` adds every field's API name and label to
help find fields such as seniority; that output must stay on your machine. Update
the tables on this page with the result, the date and the API version, and
correct the contracts where the org differs.
