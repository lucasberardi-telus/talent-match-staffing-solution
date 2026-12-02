# Project rules

These boundaries apply to implementation and AI-assisted work. They do not settle
the open decisions in the [roadmap](../../talent-match-roadmap.md#decisions).
Use the [glossary](../../tmss-project-overview.md#glossary) consistently, including
**hold** for capacity set aside, not an assignment. Original source labels remain
unchanged when quoted.

## Salesforce and data ownership

Salesforce is read-only. App actions never write to Salesforce or imply that an
assignment there ended. Sync maintains Salesforce-derived information; app actions
maintain staffing context; matching produces recommendations. Keep those ownership
boundaries explicit without treating the spike's table names or stack as approved.

Show missing information as missing, not as an inferred fact. Salesforce objects,
fields, skill coverage and availability calculations remain unverified until
access is approved and evidence is recorded in discovery. Preserve data freshness
and make failed or incomplete updates visible; do not present stale data as current.

The spreadsheet is imported once. Resolve unmatched and ambiguous employees before
switching, then retain the spreadsheet only as a read-only reference, not a second
editable source. Its storage, retention and deletion require Security approval.

## Staffing and matching

Recruiters make staffing decisions. A match is a recommendation, not an assignment,
application or offer. A hold does not become real work just because Salesforce
represents it through a placeholder project; releasing it in the app does not end
that assignment. Confirm suspected placeholders before treating them as holds.

Compare every employee against the same requirements for an RR. Separate required
and preferred requirements; distinguish missing evidence from a missing skill.
Show the evidence and uncertainty, validate recommendations before display, and
keep results stable until the RR, profile or criteria change. Opportunity probability
prioritizes RRs; it does not alter a match. Interests indicate preference, not skill
evidence. Holds are staffing context, not matching input.

Count each employee once within the agreed bench definition and scope. Keep held
capacity distinct in reporting and show overlapping statuses without adding them
together. Offered capacity must not inflate
bench metrics. Counting formulas, hold duration, score display, thresholds and
timing remain proposals until their decision owners agree them.

## Access and employee views

Recruiter / Staffing describes business responsibilities; Admin describes access
management. Do not assume recruiters are admins or grant permissions from a job
title, email domain or a manager's name. Corporate sign-in is not sufficient
authorization. The final permission model remains open.

Employees see only safe generic RRs and their own information, never project,
client, Opportunity, project staff or other employees' matches. Protect direct API
access as well as the UI. Review free-text explanations, rare titles, skills and
dates for indirect disclosure; removing names alone is not enough. Closed RRs
disappear from employee views. Salesforce access must not defeat these protections.

| Employee-facing information | Keep private |
|---|---|
| RR title, seniority, generic brief and standard skills | Project, client, Opportunity and project staff |
| General start period, duration and allocation range | Exact project-identifying dates and raw Salesforce descriptions |
| Own fit, strengths, gaps and reviewed explanation | Other employees' information and the recruiter's private explanation |
| Generalized skills demand, RR titles and certifications | Demand tied to individual projects or clients |
| Direct manager and Recruiting contact channels | Other project contacts |

Use the direct manager recorded in Salesforce for interest routing. Correct missing
or wrong manager information in Salesforce; Recruiting is the fallback until the
app receives the correction. Record the contact used. Showing a manager on the
bench does not grant app access, and expressing interest does not imply selection.

## AI and confidential information

Only approved, minimized information may reach an AI provider. Matching inputs
exclude names, emails, compensation, holds and Opportunity probability. Identifiers
and free text still need review; removing names and emails is not anonymization.
The spreadsheet is never sent to AI or committed to the repository.

Approval must cover the destination and purpose. Approval for matching does not
authorize a coding assistant to read real staffing data, nor automatically cover
today's manual use of report exports. Budget and provider approval remain blockers.
Do not treat a model named in the spike as available or approved.

Keep real employee records, client-confidential information and secrets out of
commits, fixtures, logs, screenshots, PRs and AI prompts. Use clearly synthetic
examples, not production records with names removed. Review research exports for
sensitive content before committing or sharing; staged files are not proof of safety.
Ignored data directories reduce accidental commits but do not enforce this boundary.

## Notifications and failure behavior

Notify the responsible recruiter about actionable changes; group non-urgent updates
in a daily summary. Do not flood users after an initial import or repeat alerts for
small match changes. Without a responsible recruiter, route to the practice lead
and flag the missing responsibility. Follow, mute and postpone behavior must honor
the agreed user preferences. Email and Slack are undecided scope.

Do not silently convert a failed sync, missing approval or unvalidated model output
into a successful result. Preserve the last known state and expose the limitation
where relevant; implementation details require the chosen stack and accepted ADRs.

## Evidence before configuration

Do not hard-code proposed business values as approved defaults. Mark proposals
with their source and the decision they depend on. Test agreed boundaries with
synthetic inputs, including forbidden access, incomplete data and integration
failures, following [CONTRIBUTING.md](../../CONTRIBUTING.md#verification).
