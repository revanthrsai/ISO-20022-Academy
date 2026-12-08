# ISO 20022 Academy Translator API

The FastAPI service applies deterministic field mappings, checks the target
format, and compares values with the source. It lists values with no place in
the target. Safe repairs are applied by rule and any remaining issues are
reported for manual review.

| Endpoint | Purpose |
|---|---|
| `GET /api/health`, `HEAD /api/health` | Service liveness. GET includes the supported translation count. |
| `POST /api/check` | Validate a message and identify its direct equivalent |
| `POST /api/translate` | Translate a supported pair. Send `fix: true` to repair first |
| `POST /api/repair` | Apply safe fixes and report unresolved findings |
| `GET /api/admin/traffic` | Owner-only Cloudflare traffic totals and breakdowns. Use `days=1`, `days=7`, or `days=30` |
| `GET /api/admin/service` | Owner-only usage counts and translation pairs since the service started |

Unsupported conversions return HTTP 422 with a reason. The owner endpoint
requires `X-Admin-Key` and the dashboard keeps it in memory until locked or
reloaded. Counters are stored in process memory and reset on restart.

Run from `ai-api/` with Python 3.12:

```sh
pip install -r requirements-dev.txt
python -m pytest -q
uvicorn app.main:app --reload --port 8000
```

Set the API base URL in `assets/js/translator.js` and `dashboard/index.html` to
`http://localhost:8000` to use the local service. Render runs the Dockerfile
with `ai-api` as the root directory. See `.env.example` for configuration.
Set `ADMIN_KEY` on Render to unlock dashboard analytics, using at least 16 characters.
Configure `CF_API_TOKEN` with Account Analytics read permission and set `CF_ACCOUNT_ID` on Render. The optional `CF_SITE_TAG` selects the Web Analytics site. The default hostname is `iso20022academy.in`.
