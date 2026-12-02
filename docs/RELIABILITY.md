# Reliability

- **Sync:** scheduled plus on demand. Read-only. If it fails, keep the old mirror and show the stale-data banner (over 24 hours).
- **Health:** `GET /health` returns `{"status":"ok"}`.
- **Config:** bad env values stop the backend at startup, on purpose.
- **LLM budget:** USD 10 per day. After that, show `stale` results. Never fail the page.
- **Jobs:** no message broker. Outbox table plus a dispatcher every 5 minutes.
- **Database:** SQLite now. Keep SQL plain so the move to Postgres is simple.

Targets (uptime, sync time) are not set yet. Add them here when agreed.
