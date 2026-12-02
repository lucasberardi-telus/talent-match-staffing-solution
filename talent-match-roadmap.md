# Talent Match — Roadmap

| | |
|---|---|
| Source | [Discovery](talent-match-initiative.md) |
| Cadence | Biweekly, starting Friday 13 November 2026 |
| Status | Draft for Jira |

The roadmap is organized by epics, not by releases. Each epic can start
once the epics and decisions it depends on are done; what gets built next
is chosen every cycle from what is unblocked and most valuable.

## How this maps to Jira

| Roadmap | Jira |
|---|---|
| Talent Match | Initiative (or parent Epic) |
| Area (Foundations, Bench, Matching…) | Label |
| Epic (`E1`, `E2`…) | Epic |
| Story row | Story; "Done when" goes into acceptance criteria |
| Decision (`D1`, `D2`…) | Task assigned to who answers, linked as **blocks** to the epics it affects |
| Depends on | **is blocked by** link between epics |
| `CU-xx` | Reference in the description |

## Capability reference

CU IDs identify capabilities, not release commitments or Jira ticket numbers.
This is their canonical index; the epic stories below own acceptance criteria.
CU-13 covers data freshness in E6 and matching freshness in E13.

| ID | Capability | Epic |
|---|---|---|
| CU-01 | Review the staffing overview and filter the bench by urgency | E8, E9 |
| CU-02 | Start an assignment action from a bench record | E18 |
| CU-03 | Import the spreadsheet once | E7 |
| CU-04 | See employees and explanations for an RR | E13 |
| CU-05 | See the best RRs for an employee | E13 |
| CU-06 | Prepare replacements for ending assignments | E19; scope undecided |
| CU-07 | Identify and confirm placeholder projects | E11 |
| CU-08 | See held employees alongside their availability | E11 |
| CU-09 | Create a hold with its required information | E11 |
| CU-10 | Review, renew or release expiring holds | E11 |
| CU-11 | Flag held employees when an RR of the same type opens | E13 |
| CU-12 | Request a Salesforce refresh | E6 |
| CU-13 | See when data and matches were last updated | E6, E13 |
| CU-14 | See personal fit to generic RRs as an employee | E16 |
| CU-15 | Express interest through manager or Recruiting | E16 |
| CU-16 | Offer spare capacity while assigned | E21; scope undecided |
| CU-17 | Record a probable or confirmed extension | E10 |
| CU-18 | Record interests and next challenge | E10 |
| CU-19 | Prioritize RRs by probability and start date | E12 |
| CU-20 | See generalized skills demand as a recruiter | E20; scope undecided |
| CU-21 | See generalized skills demand as an employee | E16 |
| CU-22 | Receive a bench-entry prompt and update interests | E16 |
| CU-23 | Answer an interest and knowledge survey per RR | E22; scope undecided |

## Epics at a glance

| Area | Epic | Depends on |
|---|---|---|
| Foundations | E1 · Access and approvals | — |
| Foundations | E2 · Verify information | E1 |
| Foundations | E3 · Staffing definitions | — |
| Foundations | E4 · Design | E3 |
| Bench | E5 · Sign-in and access | E1 |
| Bench | E6 · Salesforce updates | E1, E2, D2 |
| Bench | E7 · Spreadsheet import | E6, D3 |
| Bench | E8 · Bench view | E4, E6, D1 |
| Bench | E9 · Overview | E8, E11 |
| Bench | E10 · Staffing context | E8, D4 |
| Bench | E11 · Holds | E6, D4, D5 |
| Matching | E12 · RR requirements and prioritization | E6 |
| Matching | E13 · Matching | E12, D6, D7 |
| Matching | E14 · Match validation and cost | E13, D8 |
| Notifications | E15 · Recruiter notifications | E8, E11, D9; strong-match notices need E13 |
| Employees and managers | E16 · Employee access | E5, E13, D10 |
| Employees and managers | E17 · Manager access | E16, D11 |
| Staffing actions | E18 · Assignment actions | E8, D12 |
| To decide | E19 · Replacement lists | E13, D13 |
| To decide | E20 · Skills demand | E12, D13 |
| To decide | E21 · Offered capacity | E16, E17, D14 |
| To decide | E22 · Per-RR survey | E16 |
| To decide | E23 · Email and Slack notifications | E15 |
| To decide | E24 · Expansion beyond Argentina | Pilot results |

```
E1 Access ──► E2 Verify ──► E6 Salesforce updates ──┬─► E7 Import
                                                    ├─► E8 Bench view ──┬─► E9 Overview
E3 Definitions ──► E4 Design ───────────────────────┘                   ├─► E10 Staffing context
                                                    ├─► E11 Holds       ├─► E15 Notifications
                                                    │                   └─► E18 Assignment actions
                                                    └─► E12 RR requirements ──► E13 Matching ──┬─► E14 Validation
                                                                                               └─► E16 Employees ──► E17 Managers
```

## Foundations

### E1 · Access and approvals

| Story | Done when |
|---|---|
| Request the app's Salesforce connection | Salesforce admin approves read access covering the whole pilot |
| Confirm employees cannot see hidden project details through Salesforce | Salesforce admin confirms |
| Get Security approval for sign-in, hosting and storage of the spreadsheet export | Security approves, including retention and deletion |
| Request Security approval for the AI provider and the information sent to it | Request submitted (answer is D6) |
| Get the bench spreadsheet and the Salesforce reports staffing uses today | Lucas lists the ~5 sources; Tomás confirms and shares them |

### E2 · Verify information

| Story | Done when |
|---|---|
| Verify the Salesforce information the app needs | Each [information need](talent-match-initiative.md#information-to-verify) is found, missing or replaced with evidence |
| Locate seniority, time zone, language level, CV and project type | Source recorded or marked as missing |
| Check direct manager accuracy | Sample reviewed with Recruiting |
| Measure skill coverage in Argentina | Coverage known; ratings confirmed as self-declared or validated |
| Understand how Resource Planner calculates availability | Compared with assignments and Salesforce bench categories |
| Map each spreadsheet column | Meaning agreed with Tomás |

### E3 · Staffing definitions

Turns the decisions below into agreed rules: D1, D2, D4, D5 and pilot scope.

| Story | Done when |
|---|---|
| Agree the bench definition and counting rules | D1 answered |
| Agree the entering-bench window | 14 days confirmed or changed |
| Agree update frequency and data-age warning | D2 answered |
| Agree who records extensions, interests and holds | D4 answered |
| Agree hold rules | D5 answered |
| Confirm pilot scope | Contractors, strategy/digital marketing and other business lines in or out |

### E4 · Design

| Story | Done when |
|---|---|
| Design the overview and bench view | Validated with Tomás |
| Design employee details, holds and extensions | Validated with Tomás |
| Design matching views | Validated with Recruiting |
| Design employee and manager views | Validated with Chango, Nahuel and Recruiting |

## Bench

### E5 · Sign-in and access

| Story | Done when |
|---|---|
| Corporate Google sign-in | Only `@telus.com`, `@telusdigital.com`, `@gm2dev.com` and `@willowtree.com` can sign in |
| Admin access control | Admins manage who uses the app |
| Manager and employee app roles | Each role sees only what its permissions allow |

E5 provides access controls, not a commitment to enable all workflows together.
Employee and manager experiences depend on E16/E17 and their approved permissions.
The admin/recruiter overlap remains open; do not infer privileges from a responsibility.

### E6 · Salesforce updates

| Story | CU | Done when |
|---|---|---|
| Update employees, assignments, RRs, projects and Opportunities from Salesforce | — | Updates run at the agreed frequency without recruiter action |
| Request a refresh | CU-12 | A recruiter refreshes and sees the result |
| Show when data was last updated | CU-13 | Data age always visible; warning when too old |
| Show missing information as missing | — | No missing value is shown as fact |

### E7 · Spreadsheet import

| Story | CU | Done when |
|---|---|---|
| Import the spreadsheet once | CU-03 | Bench records are in the app |
| Match each record to its Salesforce employee | CU-03 | Unmatched and ambiguous records listed and resolved before switching |
| Keep the spreadsheet read-only | CU-03 | Recruiters stop editing it |

### E8 · Bench view

| Story | CU | Done when |
|---|---|---|
| Group employees: Needs action, Entering bench, On bench, On hold | CU-01 | Nearest relevant date first; Salesforce category shown as secondary |
| Search and filter | CU-01 | Search by employee or skill; filter by responsible recruiter, practice, country and skill |
| Default view | CU-01 | Starts at "My employees · Needs action" in the pilot country; "All" one click away |
| Employee record | CU-01 | Name, employee role, region, status, available percentage, assignment timing or days on bench, interest, responsible recruiter and direct manager |
| Employee details | CU-01 | Skills, extensions, hold context, notes and history |
| Empty state | CU-01 | "Nothing urgent today" and the next event |
| Accessible status | — | Urgency and status readable without color |

### E9 · Overview

| Story | CU | Done when |
|---|---|---|
| Bench total and availability breakdown | CU-01 | Each employee counted once; fully/partially available breakdown relates to the total; overlaps shown, not added |
| Entering bench, open RRs and expiring holds | CU-01 | Each count opens its list; entering bench is separate from the current bench total; held capacity stays visible |
| RRs needing attention and items to review | CU-01 | This week's RRs, outdated profiles, unconfirmed extensions and expiring holds listed |
| Consistent overview scope | CU-01 | Counts reflect the same scope and bench records; pilot, last update and refresh option visible |

### E10 · Staffing context

| Story | CU | Done when |
|---|---|---|
| Record a probable or confirmed extension | CU-17 | Confirmed removes the employee from Entering bench; probable keeps them with a warning |
| Record interests and next challenge | CU-18 | Visible on the bench record |
| Change history | — | Each change shows who, when and what |

### E11 · Holds

| Story | CU | Done when |
|---|---|---|
| Identify and confirm placeholder projects | CU-07 | An authorized user confirms suspected placeholders before they count as holds; recruiter/admin responsibility remains open in D4 |
| Show held employees with their availability | CU-08 | "Available with a hold", with type, reason, responsible recruiter and expiry |
| Create a hold | CU-09 | Required information enforced |
| Review, renew or release expiring holds | CU-10 | Releasing does not imply a Salesforce assignment ended |

## Matching

### E12 · RR requirements and prioritization

| Story | CU | Done when |
|---|---|---|
| Separate required and preferred skills for each RR | — | Every employee compared against the same requirements |
| Prioritize RRs by Opportunity probability and start date | CU-19 | Order changes; match does not |

### E13 · Matching

| Story | CU | Done when |
|---|---|---|
| See employees and explanations for an RR | CU-04 | Met, partly met and missing requirements shown with evidence |
| See the best RRs for an employee | CU-05 | Shown in the bench record |
| Distinguish missing evidence from a missing skill | — | Uncertain results flagged for review |
| Keep results stable | CU-13 | Match changes only when the RR, profile or criteria change; last update shown |
| Flag held employees when an RR of the same type opens | CU-11 | Warning shown |
| Remove personal and confidential details before matching | — | Approved input follows the [AI data rules](docs/rules/project.md#ai-and-confidential-information), verified before provider calls |

### E14 · Match validation and cost

| Story | Done when |
|---|---|
| Validate matches against staffing decisions | Compared on real RRs, with Vicky's Artifact as baseline if accepted |
| Agree match display | D8 answered |
| Confirm operating cost | Within the approved AI budget before expanding the pilot |

## Notifications

### E15 · Recruiter notifications

| Story | Done when |
|---|---|
| Notify the responsible recruiter when an employee enters bench soon | In-app; confirmed extensions omitted |
| Notify about expiring holds | Recruiter responsible for the hold notified |
| Notify about new strong matches | Grouped per employee; small changes do not repeat the alert |
| Notify when an RR opens for a hold's type | Recruiter responsible for the hold notified |
| Daily summary | Non-urgent updates grouped |
| Follow, mute or postpone | Available per user |
| Route without a responsible recruiter | Goes to the practice lead; missing responsibility flagged |
| No flood after the initial import | Existing records do not trigger notifications |

## Employees and managers

### E16 · Employee access

| Story | CU | Done when |
|---|---|---|
| See open RRs ordered by own fit | CU-14 | Generic brief, strengths and gaps; no project, client or Opportunity |
| Express interest through manager or Recruiting | CU-15 | Not an application; contact used is recorded |
| See most requested skills | CU-21 | Not linked to projects or clients |
| Prompt before entering bench | CU-22 | Employee updates interests |
| Privacy review of RRs shown to employees | — | Identifying details removed; closed RRs disappear; unusual postings reviewed |

### E17 · Manager access

| Story | Done when |
|---|---|
| Managers receive and handle their employees' interest | Within agreed permissions |
| Feedback when an employee is not selected | Agreed with Chango, Nahuel and Recruiting |

## Staffing actions

### E18 · Assignment actions

| Story | CU | Done when |
|---|---|---|
| Start an assignment action from a bench record | CU-02 | A recruiter acts only within agreed responsibilities and permissions; link to Salesforce or another workflow, per D12 |

## To decide

Epics with an agreed idea but open scope. Each starts with a story to
decide whether and how to build it.

| Epic | CU | Idea |
|---|---|---|
| E19 · Replacement lists | CU-06 | Suggest employees before an assignment ends; 14 days proposed |
| E20 · Skills demand | CU-20 | Generalized skills demand for recruiters; the employee view is in E16 |
| E21 · Offered capacity | CU-16 | Assigned employees offer spare time for training or another team; never counted as bench |
| E22 · Per-RR survey | CU-23 | Interest and self-assessed knowledge on a 1–5 scale |
| E23 · Email and Slack notifications | — | Extend E15 beyond in-app |
| E24 · Expansion beyond Argentina | — | Brazil, then US, then other countries |

## Decisions

Create each as a Jira task and link it as **blocks** to its epics. No confirmed
answers are recorded here yet. Change status only with the responsible owner's
answer; record the resolution, confirmation date and evidence together. D IDs
are local references, not TMSS ticket numbers.

| ID | Decision | Who answers | Blocks | Status |
|---|---|---|---|---|
| D1 | Bench definition and counting rules; equivalent bench days | Tomás | E8, E9 | Open |
| D2 | Update frequency and data-age warning | Staffing + Lucas | E6 | Open |
| D3 | How unmatched employees are handled during import | Tomás + Lucas | E7 | Open |
| D4 | Who records extensions, interests and holds | Recruiting + Lucas | E10, E11 | Open |
| D5 | Hold length (14 or 30 days) and expiry warning (24 or 48 hours) | Recruiting | E11 | Open |
| D6 | AI provider and information sent to it | Security | E13 | Open |
| D7 | AI budget | Initiative lead + approvers | E13, E14 | Open |
| D8 | Strong-match definition; range or exact percentage | Recruiting | E14, E15 | Open |
| D9 | Notification settings | Recruiting | E15 | Open |
| D10 | Generic briefs and what employees may see | Chango + Nahuel + Recruiting; identity note below | E16 | Open |
| D11 | Interest routing and feedback when not selected | Recruiting + managers | E16, E17 | Open |
| D12 | Assignment workflow and permissions | Recruiting + Salesforce admin + Lucas | E18 | Open |
| D13 | Whether replacement lists and recruiter skills demand are built | Tomás + lead | E19, E20 | Open |
| D14 | Whether offered capacity needs prior manager approval | Recruiting + managers | E21 | Open |

The discovery alias “Chango” needs [identity confirmation](talent-match-initiative.md#open-questions).
Do not assume it names the stakeholder listed in the overview. Candidate timings
and thresholds remain in [discovery](talent-match-initiative.md#notification-proposals),
not here as approved values. Additional questions may become decisions after
triage; do not invent resolutions or ticket keys.
