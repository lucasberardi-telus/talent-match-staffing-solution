# TMSS — Project Overview

| | |
|---|---|
| Type | Internal tool |
| Status | Discovery and design; implementation not started |
| Owner and lead | Lucas Berardi |
| Sponsor | Nahuel Novo |
| Clients — Staffing | Tomás Marzinelli · Jonathan Spasiuk |
| Development | Agustin Walas · Ignacio Bergantiños · Santiago Garrote |
| Design | Pablo Arribas |
| Start date | 5 November 2026 |
| Pilot | Argentina |
| Delivery date | Not committed; depends on approvals, validated data and team availability |
| Repository | Available; implementation not started |
| Board | Pending |

## Problem

Recruiters rebuild the staffing picture for each Resource Request (RR),
cross-referencing Salesforce reports, Resource Planner and the bench
spreadsheet, then sending exports to Claude to compare employees. The
spreadsheet goes stale; skills and extensions are incomplete; employees
reserved on placeholder projects can disappear from the bench.

Salesforce's built-in matching prioritizes availability rather than fit
to the RR's requirements. Staffing needs both: who is available and who
can cover the work.

In discovery, Tomás described staffing more than 700 employees across about
120 active projects: gathering those sources, comparing employees with Claude,
validating with managers and following up on missing information for each RR.
Salesforce matching can suggest Java profiles for a .NET RR because it prioritizes
availability. Staffing estimates a potential time saving of 25–30%;
this is an expectation to validate, not a measured result.

## Glossary

| Term | Meaning |
|---|---|
| Bench | An employee's available capacity between or alongside assignments; the exact definition is open |
| Resource Request (RR) | A client-requested position for a project |
| Assignment | An employee's allocation to a project, with dates and a percentage |
| Hold | Capacity set aside for an RR or project, with a reason, responsible recruiter and expiry; not a confirmed assignment |
| Placeholder project | A Salesforce project used to reserve employees while they await real work |
| Extension | A probable or confirmed continuation of an assignment |
| Match | A recommendation explaining how an employee fits an RR's requirements |
| Opportunity | A potential sale whose probability helps prioritize RRs |
| Responsible recruiter | The recruiter accountable for a staffing action; a responsibility, not a separate app role |
| Direct manager | The employee's manager; displaying this information does not grant app access |
| Daily summary | Non-urgent updates grouped rather than sent as separate notifications |
| Offered capacity | Spare time an assigned employee volunteers; not bench capacity |
| Strong match | A match meeting the agreed notification criteria; the threshold is not yet decided |

Use these terms consistently. Recruiter / Staffing names the business responsibility;
Recruiting names the team referenced for routing and follow-up. Admin is an
access-management responsibility, not a synonym for recruiter.

## Proposed solution

Our app brings Salesforce information and the staffing context missing
there into one place, reducing the number of sources recruiters must
check to make a decision.

## Who would use it?

| User or responsibility | What they would do | Benefit |
|---|---|---|
| Recruiter / Staffing | Review the bench and RRs, maintain staffing context and review recommendations | One staffing view, explained matches and actionable follow-up |
| Employee | Review generic RRs, their own fit and skills demand; express interest | Understand possible work and development needs without seeing project or client details |
| Direct manager | Handle interest from their employees within agreed permissions | Interest routed through the agreed channel |
| Admin responsibility | Manage approved access, configuration and the initial import | Controlled access and migration |

This table describes responsibilities, not a final permission model.
The [access rules](docs/rules/project.md#access-and-employee-views) explain the
boundaries; the final permission model remains open.

## How would it work?

### 1. Bring the information together

Salesforce supplies employee records, skills, assignments, RRs and Opportunities,
subject to verification. The bench spreadsheet is reconciled and imported under
the [migration rules](docs/rules/project.md#salesforce-and-data-ownership).

Salesforce updates run periodically and recruiters can request a refresh.
The app shows the last update and warns when information is too old. It
does not promise real-time data; frequency and warning rules remain open.

### 2. Review the bench and maintain staffing context

Recruiters review employees grouped by urgency: Needs action, Entering
bench, On bench and On hold. Search and filters help them find employees
and skills. Records show availability, assignments, responsible recruiter,
direct manager and change history.

Recruiters add holds, probable or confirmed extensions, interests and notes
that Salesforce does not consistently provide. Employees reserved on
confirmed placeholder projects remain visible alongside their availability.
Hold behavior follows the [staffing rules](docs/rules/project.md#staffing-and-matching).

### 3. Review explained matches

For each RR, recruiters see recommended employees with requirement-by-requirement
evidence. They can also review the best RRs for an employee, following the
[matching rules](docs/rules/project.md#staffing-and-matching). AI approval, budget,
score display and strong-match criteria remain in the roadmap decision register.

### 4. Follow up on changes requiring action

The responsible recruiter receives in-app notifications for events such
as upcoming bench entries, expiring holds and new strong matches.
Non-urgent updates are grouped in a daily summary. Match notifications
depend on matching; notification thresholds and timing still need agreement.
Email and Slack are not committed scope.

### 5. Let employees explore generic RRs

The proposed employee view shows open RRs as generic briefs, ordered by
the employee's own fit, with strengths, gaps and generalized skills demand.
Content must follow the [employee-view rules](docs/rules/project.md#access-and-employee-views).

Employees express interest through their direct manager or Recruiting.
Interest is not an application or an offer. Safe RR content, routing,
permissions and feedback remain open decisions.

## Current status

- Research records the Bench Match spike as approved on 5 November 2026 and
  attributes the employee-participation direction to “Chango and Nahuel.” This
  covers the direction, not permissions or interest routing; the Chango identity
  still needs confirmation in the discovery question log.
- Biweekly discovery with Staffing started on 13 November 2026.
- Desktop and mobile flows have been prototyped with sample data. They are
  not a working app and do not settle the open staffing rules.
- No implementation has started. The repository is available; the board is pending.

### Access and approval dependencies

| Dependency | Status and effect | Owner |
|---|---|---|
| Salesforce connection and read-only integration access | Blocked: Connected App not approved (`invalid_app_access`). The proposed objects and fields were checked in the full sandbox through a staff login ([PSA reference](docs/references/salesforce-psa.md)); the integration user's access and production remain unverified. | Salesforce admin |
| Sign-in, hosting and data storage | Security approval required, including storage, retention and deletion of the spreadsheet export. These affect the app, not only matching. | Security |
| AI provider and information sent to it | Approval pending. AI matching cannot operate with employee data until approved. | Security |

## Scope and dependencies

Work is organized by epics, not MVPs, phases or releases. Each cycle selects
the most valuable work that is unblocked. The
[roadmap](talent-match-roadmap.md) owns the detailed stories, acceptance
criteria and dependency links.

The proposed scope covers the bench, staffing context and holds, RR matching,
recruiter notifications, employee and manager access, and staffing actions.
The workflows above explain the user experience; the roadmap owns acceptance
criteria. Expansion beyond Argentina depends on pilot results and a scope decision.
No fixed release order is committed.

### Scope still to decide

E19–E24 cover replacement lists, skills demand for recruiters, offered
capacity, per-RR surveys, email and Slack notifications, and expansion
beyond Argentina. Their inclusion and priority are not committed.

Generalized skills demand for employees is part of the proposed employee
experience; the separate recruiter view remains a scope decision.

Writing to Salesforce, dashboards, CVs and interview information are not
planned in the current scope.

## Product boundaries

The [project rules](docs/rules/project.md) own the Salesforce, staffing, matching,
access, privacy and notification boundaries. They apply across epics; a research
proposal or prototype does not override them.

## Open product decisions

The [roadmap decision register](talent-match-roadmap.md#decisions) owns D1–D14,
their owners, status and blocked epics. Additional discovery questions, including
pilot coverage, remain in the [question log](talent-match-initiative.md#open-questions).
These are unresolved decisions, not settled acceptance criteria.

## Next steps

1. Resolve Salesforce access and request the relevant Security approvals in
   parallel. If access is delayed, assess whether approved report exports
   can support discovery; they are not a replacement for the planned sync.
2. Validate the available Salesforce information and skill coverage once
   access is granted. Agree bench, hold, access and notification rules with
   Staffing.
3. Create the board. Use the roadmap's epics, stories and
   blocking decisions rather than a fixed release sequence.
4. Select unblocked work each cycle and validate outcomes with Staffing.

The [README](README.md) is the documentation index and owns technical setup.
