# Design

Screens and flows live in the design canvas
[Talent Match · Flows and screens](https://claude.ai/artifact/9PWuwwQWwvc5q9qG1NiRra)
(claude.ai, shared with the team). It is a proposal: whether this version is
agreed with the staffing team is an open question. Its names, requests and
percentages are sample data.

## Visual system

The canvas uses the TELUS Digital Design System. Its tokens (colour, spacing,
radius, shadow, type scale) are copied into
[frontend/src/styles/tokens.css](../frontend/src/styles/tokens.css), and the
shadcn/ui theme maps to them ([FRONTEND.md](FRONTEND.md),
[decision](design-docs/0004-ui-components-shadcn.md)). Use theme colours and
tokens, never raw hex values.

Open: the TELUS font files ("HN for TELUS SA") are not in the repo until their
licence for this use is confirmed. The font stack falls back to Helvetica Neue
and Arial.

## Screens

| Canvas board | Route | Phase |
|---|---|---|
| 1.1 Sign in | `/sign-in` | MVP P1 |
| none (added in the app) | `/register` | open, see below |
| 1.2 Staffing summary | `/overview` | MVP P1 |
| 1.3 Bench (cards · table · list) | `/bench` | MVP P1 |
| 1.4 Editable profile | `/bench/[employeeId]` | MVP P1 |
| 2.1 Request and matches | `/requests`, `/requests/[requestId]` | MVP P2 |
| 2.2 Holds | `/holds` | MVP P2 |
| 2.3 Notifications inbox | `/notifications` | MVP P2 |
| 3.1 Employee home | `/home` | Phase 2 |
| 3.2 Generic role | `/roles`, `/roles/[roleId]` | Phase 2 |
| 3.3 My profile | `/profile` | Phase 2 |

The canvas also has 390 px versions of the bench, request, employee home and
generic role screens, and a shared top bar whose links change with the
app-access role.

Open: the sign-in screen also offers email and password, and `/register`
creates an account. Neither is in the canvas, and both conflict with
[SECURITY.md](SECURITY.md), which allows only Google sign-in for four company
domains. They are UI only and authenticate nothing. Security decides whether
password accounts are allowed before any auth code backs them.

## Rules

- The bench view is the most visible screen. Keep it dense, scannable and calm.
- Show match as a band, never an exact number.
- Real buttons, links and labels. Text contrast 4.5:1 or better. Works at phone width.
- Show data age (last sync) on every data screen.
