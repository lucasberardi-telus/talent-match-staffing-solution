# Talent Match — Discovery

This document owns information needs, research proposals and follow-up questions.
Context, terms, user workflows and status live in the [overview](tmss-project-overview.md);
boundaries in the [project rules](docs/rules/project.md). The [roadmap](talent-match-roadmap.md)
owns delivery, capability IDs and blocking decisions.

Earlier artifacts use MVP and Phase labels. They are historical groupings, not a
release commitment. Their admin/recruiter overlap is also an unresolved assumption,
not an approved permission model.

## Information to verify

The information available in Salesforce still needs verification. Expand
each group to see what the app needs and why. Missing information must be
shown as missing, not inferred as fact.

For each information need, record its source, proposed Salesforce object/field,
whether it is found, missing or replaced, and what evidence supports that result.
Keep mappings explicitly unverified until checked with approved access. E2 owns
this verification; the spreadsheet columns also need their meaning agreed with
Staffing before migration.

<details>
<summary><strong>Employees — Contact</strong></summary>

| Information | Purpose |
|---|---|
| Name and work email | Identify the employee and match their records |
| Employee role and job title | Understand their profile |
| Seniority | Compare with the RR; its source is still unconfirmed |
| Country, region and time zone | Check where and when they can work; the time-zone source is unconfirmed |
| Practice, cost center and legal entity | Identify the staffing group and organization |
| Contractor and active status | Define who belongs in the pilot and headcount |
| Direct manager | Show who manages the employee and route interest correctly |
| Skills, experience and certifications | Support matching; coverage and sources need checking |
| Interests and next challenge | Understand what the employee wants to do next |
| Responsible recruiter | Identify who should act and receive notifications |

Seniority, time zone and CV information have not yet been located.

</details>

<details>
<summary><strong>Skills and ratings</strong></summary>

| Information | Purpose |
|---|---|
| Employee, skill or certification | Identify what experience is recorded |
| Rating | Source scale: 1 Novice, 2 Intermediate, 3 Expert |
| Manager review and review date | Show whether the rating was validated and how current it is |
| Languages and language level | Check requirements such as B2 English; source and coverage need confirmation |

Confirm whether ratings are self-declared or manager-validated. A missing
skill record is not proof that the employee lacks the skill.

</details>

<details>
<summary><strong>Resource Requests (RRs)</strong></summary>

| Information | Purpose |
|---|---|
| RR title and seniority | Identify the profile needed |
| Notes and Role Description | Describe requirements; structured skill records are an optional supplement |
| Start, end and required allocation | Check availability and timing |
| Status | Show which RRs remain open |
| Region | Assess location fit without unnecessarily excluding suitable employees |
| Project and Opportunity | Give recruiters the staffing context; hidden from employees |
| Staffing contact and held employee | Show who handles the RR and whether an employee is already reserved |

Sales briefs are often missing from Salesforce. When a description is
missing, show only the RR title, seniority and known skills.

</details>

<details>
<summary><strong>Bench status and availability</strong></summary>

| Salesforce category | Meaning |
|---|---|
| Fully Available | No current allocation |
| Partially Available | Some capacity remains available |
| Upcoming RR | Upcoming Resource Request, as classified by Salesforce |
| Upcoming Assignment | Upcoming assignment, as classified by Salesforce |
| Fully Utilized | Fully allocated |
| New Hire | New hire category |
| Pending Departure | Departure category |

Verify these categories with staffing and compare them with assignments
and Resource Planner. Salesforce's weekly bench snapshot may lag behind
actual availability; it does not determine the app's update frequency.

Show available percentage, available-from date and days on bench together.
The proposed calculation counts free capacity: **44 days at 50% available
equals 22 equivalent bench days**. Staffing must confirm this definition.

</details>

<details>
<summary><strong>Assignments and extensions</strong></summary>

| Information | Purpose |
|---|---|
| Employee, project and assignment role | Identify the current assignment |
| Allocation percentage | Calculate remaining capacity |
| Start, end and assignment status | Show when capacity becomes available |
| Probable or confirmed extension | Avoid treating an expected continuation as a definite bench entry |
| Extension contact and review date | Identify who must confirm or revisit it |

Extensions are not consistently recorded in Salesforce. A confirmed
extension removes the employee from "Entering bench"; a probable one keeps
the employee there with a clear warning. When Salesforce records the new
end date, the separate extension note is no longer needed.

</details>

<details>
<summary><strong>Projects and holds</strong></summary>

| Information | Purpose |
|---|---|
| Project, type, client account and Opportunity | Understand the staffing need; recruiter information only |
| Placeholder status | Distinguish a hold from a real project assignment |
| Reserved employee, RR or project | Show what the employee is being held for |
| Hold type and reason | Explain why their capacity is held |
| Responsible recruiter and expiry | Identify who should review, renew or release it |

Employees on placeholder projects can look fully assigned in Salesforce even
though they are waiting for real work. Our app will make that hold
visible alongside their availability.

</details>

<details>
<summary><strong>Opportunities</strong></summary>

| Information | Purpose |
|---|---|
| Sales stage and probability | Help recruiters prioritize RRs |
| Expected close date | Assess when staffing may be needed |
| Related RR or project | Connect sales demand with the staffing need; the relationship needs verification |

The discovery described 25 / 50 / 75 / 90% probability, with 90% meaning
only the signature remains. Probability prioritizes work; it does not
change an employee's match. Employees never see it.

</details>

Access blockers belong to the [overview](tmss-project-overview.md#access-and-approval-dependencies).

## Prototype observations

The overview answers how many employees are on bench, their availability and
what needs attention; the bench answers who needs attention today. Their stories
and acceptance criteria belong to roadmap E8/E9, not a separate MVP checklist.

Prototype totals are not live figures and do not consistently match the sample
records. They must not define counting rules. The 24-hour stale-data warning is
also a proposal, subject to D2 and the agreed sync frequency.

<details>
<summary><strong>Example bench record</strong></summary>

Synthetic, illustrative data; not a live record or agreed score display.

| Detail | Example |
|---|---|
| Employee | Ana Pérez (fictional) |
| Employee role and country | Senior QA · Argentina |
| Salesforce status | Upcoming RR |
| Current assignment | Ends in 6 days |
| Availability | 100% |
| Hold | Expires in 2 days |
| Interest | AI |
| Responsible recruiter | Synthetic recruiter |
| Direct manager | Manager name from Salesforce; not specified in this example |
| Best matching RR, subject to E13/D8 | QA Lead · 80–90% (illustrative range) |
| Data last updated | 12 minutes ago |

</details>

## Matching proposals

Discovery proposed skills, availability and region as matching factors, with
region treated flexibly and interests as preferences, not skill evidence. Their
exact treatment needs agreement; follow the project rules rather than inventing
weights. Vicky's existing Claude Artifact is a possible validation baseline,
subject to acceptance in E14.

The proposed display is a percentage range such as 80–90%, with an explanation.
Exact percentages in the prototype do not settle D8. How missing required skills
limit a match also needs agreement. Avoid repeated analysis of unchanged input;
provider choices and the spike's USD 10 daily cap are proposals, not D6/D7 approval.

## Hold proposals

D5 owns hold duration and expiry behavior. The spike proposes a renewable 30-day
hold and a warning up to 48 hours before expiry; the prototype proposes a 14-day
maximum and a 24-hour warning. Neither is settled. Whether an RR of the same type
should list held employees first is also an open workflow question; holds do not
improve a match. Stable hold boundaries live in the project rules.

## Notification proposals

E15 owns notification stories and recipients. These candidate values are not
configuration defaults; they require D2, D8 and D9, and D5 for hold expiry.
Employee prompts and interest routing belong to E16/E17 and D10/D11.

| Setting | Proposal, not confirmed |
|---|---|
| Entering bench | Assignment ends within 14 days; omit confirmed extensions |
| Strong match | Enter the notification band at 80% or more; leave it below 70% to avoid repeated alerts from small fluctuations |
| Match grouping | Group per employee; at most one immediate grouped match notice every 4 hours |
| Repeat interval | 72 hours for matches; 24 hours for holds |
| Immediate-notification cap | 5 per recipient per day; excess goes in the daily summary |
| Daily summary | 09:00 |
| Quiet time | 19:00–09:00 and weekends |
| Hold expiry warning | 24 or 48 hours; unresolved |
| Review notification noise | Revisit if more than 60% are dismissed unopened or more than 10% are muted weekly |

The percentages describe the original proposal, not an accepted scoring method
or strong-match definition. Confirm the intended band behavior with Recruiting.

## Open questions

The [roadmap decision register](talent-match-roadmap.md#decisions) owns D1–D14,
their status, owners and blocking links. Do not maintain a second decision table
here. The following questions add discovery detail; a related decision or epic
is a reference, not evidence that the question is answered.

| Follow-up question | Who answers | Related |
|---|---|---|
| Do recruiters also manage access, what permissions apply, and who may start assignment actions? | Recruiting + Lucas | E5, D4, D12 |
| Who confirms suspected placeholders: an admin only, as the roadmap originally said, or a recruiter or admin, as discovery said? | Recruiting + Salesforce admin + Lucas | D4, E11 |
| Does the pilot include contractors, strategy/digital marketing and other business lines? | Tomás + relevant leads | E3 |
| How long can a probable extension remain unconfirmed? | Tomás + Recruiting | D4 |
| Is bench priority absolute, or can a substantially better assigned employee take priority? | Recruiting | D8 |
| What shared project types apply to RRs and holds, and who maintains them? | Recruiting | D5 |
| How far ahead should replacements be prepared if included? | Tomás + lead | D13 |
| What happens to offered capacity when assignments conflict or the offer expires? | Recruiting + managers | E21, D14 |
| Which reports and screens are authoritative, and how does Resource Planner calculate availability? | Lucas + Tomás + Salesforce admin | E2 |
| Are the needed records and fields present, including RR allocation, descriptions and Opportunity links? | Salesforce admin | E2 |
| Where are seniority, time zone, language level, CV and project type recorded; is the direct manager accurate? | Salesforce admin | E2 |
| Are ratings self-declared or validated, and how can skill coverage improve? | Recruiting | E2 |
| What does each spreadsheet column mean? | Tomás + Lucas | E2, D3 |
| Is Vicky's Artifact a useful baseline, and how will Staffing validate matches on real RRs? | Vicky + Recruiting | E14 |
| Notify all suitable employees or only the top-matching employees? | Recruiting | D9, D10 |
| Which employee notifications belong in scope; should Recruiting review an RR before notifying? | Recruiting | D9, D10 |
| Can Sales supply generic briefs, and which periods, regions, durations and allocation details are safe? | Employee-experience stakeholders + Recruiting | D10 |
| Does employee access include employees who are not on bench? | Employee-experience stakeholders + Recruiting | D10 |
| Where are interest responses recorded, and what feedback reaches employees not selected? | Recruiting + managers + employee-experience stakeholders | D11 |
| Does interest reach both manager and Recruiting, or does the employee choose the recipient? | Recruiting + managers | D11 |
| Can responses improve later matching, or are they only staffing feedback? | Recruiting + Lucas | D6, D8 |
| Does AI approval cover today's manual use of exported reports? | Security | D6 |
| Where may the spreadsheet export be stored, for how long, and when is it deleted? | Security + Tomás | E1 |
| Are the prototype's sample names fictional and safe to share? | Initiative lead | E1 |

Discovery names an employee-experience stakeholder as “Chango”; the overview
names Jonathan Spasiuk. Confirm the identity before treating those names as the
same person or assigning an approval. Use the overview for current team names.
The lead is recorded as “Lucas Berardi” in the overview and “Lucas Cirillo Berardi”
in the original discovery. Preserve source labels and confirm the preferred name
before producing stakeholder or approval records.

## Outstanding source comments

The [README](README.md#supporting-investigation) indexes the unchanged HTML exports.
Claude comments are absent from them. The live C4 artifact showed two open
comments; only one was captured, questioning overlapping Recruiter / Staffing
responsibilities. Its reply and the other comment still need review.
