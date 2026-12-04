# Security and personal data

## Auth

Google sign-in, limited to four company domains. A roles table in the API decides access. Roles are checked on the server, never only in the UI.

Open: the frontend shows an email-and-password option and a register screen (UI only, see [DESIGN.md](DESIGN.md#screens)). Password accounts are not approved. Do not build auth behind them until Security decides.

## LLM

- Off by default until Security approves the provider.
- Never send names, emails, pay, holds or opportunity probability.
- Send Salesforce IDs, skill ratings, role, availability window, interests, requirements.
- Redact free text before sending.

## Employee view (Phase 2)

- Separate routes `/api/employee/*`, role checked on the server.
- Unauthorized and not found both return 404.
- Show generalized roles only: catalog role, seniority, cleaned brief, allocation band (50 or less / 51–99 / 100), start as month or quarter, country.
- Hide: Salesforce IDs, raw notes, project, client, opportunity, probability, people, owner, end dates.
- Build the generalized posting during sync, not at request time. Run a denylist check on any LLM text shown to employees.
- Known risk: rare roles can be re-identified. Accepted by product.

## Secrets

Never in the repo. Use `.env` locally. `.env.example` has names only.
