# Spike summary

Distilled from the Bench Match spike doc and the C4 overview (both Spanish). Owner: Lucas Cirillo Berardi. Clients: Tomás (Digital Agency staffing), Chango, Nahuel.

## Problem

About 700–750 people and 120 active projects. Staffing downloads Salesforce reports and a spreadsheet, then pastes them into Claude by hand. Native Match Resources sorts by availability, not role. Requirements hide in Resource Request Notes and Role Description. Estimate: saves 15–20% of Tomás's time.

## Users

- **Recruiter / staffing:** owns the bench, holds, matches, the spreadsheet import.
- **Employee on bench (Phase 2):** sees generalized roles, marks interest.
- **Direct manager (Phase 2):** receives interest and capacity offers.

## Phases

- **MVP P1:** bench view, edit with history, one-time spreadsheet import, refresh on demand, holds, extensions, interests.
- **MVP P2:** ranked candidates per request, best requests per person, requests sorted by opportunity probability.
- **Then:** notifications, then the employee view (Phase 2).
- **Later:** partial capacity offers, per-role survey.

## Holds

A hold (placeholder project) needs type, owner, reason and expiry (default 30 days, renewable). Found by heuristics, confirmed by a recruiter. Held people show as "available with hold" and do not change the match %.

## Notifications (later)

Only material changes. Strong match at 80% or more, ends below 70%. Cooldown 72 h (match), 24 h (holds). Max 5 immediate notices per user per day, the rest in a 9:00 digest. Quiet hours 19:00–9:00 and weekends. In-app only at first. Outbox table, dispatcher every 5 minutes.

## Open questions

Connected App approval and field check (Salesforce admin). Spreadsheet column meanings, "days on bench" definition, extension rules (Tomás). Skill rating quality, thresholds (Recruiting). LLM provider, hosting, OAuth (Security). Brief for Sales, month vs quarter, feedback to people who showed interest (Chango, Nahuel).

## Risks

Unapproved Connected App or LLM data use blocks the project. Unverified fields, thin skills and stale weekly bench data lower match quality. Wrong `Reports_To__c` could show an employee's interest to the wrong manager.
