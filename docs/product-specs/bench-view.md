# Bench view (MVP P1)

Status: not started. Salesforce fields are unverified.

## Goal

Replace the bench spreadsheet. A recruiter sees who is, or soon will be, available and what to do about it.

## List

Groups by urgency: **Action required**, **Entering bench (14 days or less)**, **On bench**, **With hold**.

Each row, two lines:
1. Name, role, region, category chip, one time indicator.
2. Best match band, % available, interest, recruiter.

## Side panel

Header, availability, match by requirement, skills (1–3), interests, hold, recruiter notes, history.

## Filters and freshness

- Default filter: "My people · Needs action" and the pilot country (Argentina).
- Banner when the last sync is over 24 hours old.
- Refresh button starts a sync on demand.

## Edit rules

Recruiters edit notes, status, hold, extension and interest. Every edit is kept in history. The Salesforce mirror is never edited here.

## Done when

A recruiter can run a normal weekly bench review in this view without the spreadsheet. Acceptance details to be agreed with Tomás.
