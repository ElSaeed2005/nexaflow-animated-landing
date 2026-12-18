# JARVIS API — Backend (.NET)

A real REST API backend for the JARVIS AI-assistant concept, built with **ASP.NET Core Web API on .NET 8** — controllers, dependency injection, and **zero external NuGet packages** (only the ASP.NET Core shared framework).

> **Demo backend.** Data is seeded demo data in `NexaFlow.Api/Data/db.json`. The demo login below is public on purpose for portfolio review. Never ship these credentials or this signing key in production.

## Prerequisite

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) — check with `dotnet --version`

## Run it

```bash
# from the project root
dotnet run --project backend/NexaFlow.Api
# or
npm run api

# JARVIS API (.NET) starting…
# Now listening on: http://localhost:4000
```

The URL/port is configured in `NexaFlow.Api/appsettings.json` (`"Urls": "http://localhost:4000"`), and can be overridden: `dotnet run --project backend/NexaFlow.Api --urls http://localhost:5000`. The token signing key comes from the `JWT_SECRET` environment variable, falling back to the demo key in `appsettings.json` (`Auth:SigningKey`, demo only).

## Demo login

```
Email:    demo@jarvis.ai
Password: demo1234
```

## Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | — | Service status, version, uptime |
| POST | `/api/auth/login` | — | Log in, returns a signed Bearer token (1h) |
| GET | `/api/metrics/overview` | Bearer | Tasks completed, hours saved, % handled solo + % changes (legacy field names kept) |
| GET | `/api/metrics/growth` | Bearer | 12-week activity series (tasks per week, chart height) |
| GET | `/api/workspaces` | Bearer | Spaces (personal / office / home) and plans |
| GET | `/api/alerts` | Bearer | Smart alert / reminder rules |
| POST | `/api/alerts` | Bearer | Create an alert rule (persisted to `Data/db.json`) |
| POST | `/api/demo-requests` | — | Book-a-demo lead from the landing form (validated, persisted, returns 201 + id) |
| GET | `/api/demo-requests` | Bearer | List demo requests (contact details, so auth required) |

Errors are JSON: `401` for missing/invalid token, `400` for validation problems, `404` for unknown routes. CORS is enabled for local front-end development, and every request is logged to the console (`POST /api/alerts -> 201 (2ms)`).

## Try it with curl

```bash
# 1) Health
curl http://localhost:4000/api/health

# 2) Login and save the token
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@jarvis.ai","password":"demo1234"}' \
  | python3 -c 'import sys,json; print(json.load(sys.stdin)["token"])')

# 3) Protected data
curl http://localhost:4000/api/metrics/overview -H "Authorization: Bearer $TOKEN"
curl http://localhost:4000/api/metrics/growth   -H "Authorization: Bearer $TOKEN"
curl http://localhost:4000/api/workspaces       -H "Authorization: Bearer $TOKEN"
curl http://localhost:4000/api/alerts           -H "Authorization: Bearer $TOKEN"

# 4) Create an alert (persists in NexaFlow.Api/Data/db.json)
curl -X POST http://localhost:4000/api/alerts \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"type":"revenue_spike","channel":"whatsapp","threshold":25,"message":"Revenue jumped more than 25% today"}'

# 5) Book a demo (public form endpoint -> 201; invalid payload -> 400)
curl -X POST http://localhost:4000/api/demo-requests \
  -H 'Content-Type: application/json' \
  -d '{"name":"Layla Haddad","email":"layla@brightline.studio","company":"Brightline Studio","monthlyOrders":"5000-20000","message":"Scheduling eats our Fridays"}'

# 6) List demo requests (auth required -> 401 without a token)
curl http://localhost:4000/api/demo-requests -H "Authorization: Bearer $TOKEN"
curl -i http://localhost:4000/api/demo-requests
```

## Architecture

```
backend/
├── README.md                     # this file
└── NexaFlow.Api/                 # ASP.NET Core Web API project (net8.0)
    ├── NexaFlow.Api.csproj       # Microsoft.NET.Sdk.Web, no NuGet packages
    ├── Program.cs                # host, DI, CORS, request logging, JSON 404
    ├── appsettings.json          # Urls (localhost:4000), demo signing key
    ├── Controllers/
    │   ├── HealthController.cs   # GET  /api/health
    │   ├── AuthController.cs     # POST /api/auth/login
    │   ├── MetricsController.cs  # GET  /api/metrics/overview, /growth
    │   ├── WorkspacesController.cs
    │   └── AlertsController.cs   # GET/POST /api/alerts + validation
    ├── Models/
    │   └── Models.cs             # Database, User, Workspace, Metrics, Alert, DTOs
    ├── Services/
    │   ├── AuthService.cs        # HMAC-SHA256 signed tokens, constant-time verify
    │   ├── DataStore.cs          # data layer — the seam where EF Core slots in
    │   └── RequireAuthAttribute.cs # Bearer-token action filter (401 JSON)
    └── Data/
        └── db.json               # seeded demo data (users, spaces, metrics, alerts, demoRequests)
```

- **Auth:** login returns a JWT-shaped token signed with HMAC-SHA256 (`System.Security.Cryptography`), verified in constant time, 1-hour expiry. Protected endpoints carry `[RequireAuth]` and expect `Authorization: Bearer <token>`.
- **Data:** `DataStore` reads/writes `Data/db.json` (atomic write via temp file + rename, lock-guarded). Alert creation persists across restarts.
- **Front-end link:** when the landing page runs on `localhost`, `js/main.js` logs in with the demo account, fills the activity counters/chart from `/api/metrics/*`, and the book-a-demo form posts to `/api/demo-requests`. On GitHub Pages it skips the API, uses built-in demo numbers, and the form falls back to a prefilled email — same page, no errors.

## How this scales to production

This demo is intentionally dependency-free; a real JARVIS would grow like this:

1. **Database:** replace `db.json` with **EF Core + PostgreSQL or SQL Server** (users, workspaces, events, metrics, alerts) with migrations. Only `DataStore` changes — controllers and the REST contract stay the same. Multi-tenant isolation by `workspaceId` on every query.
2. **Auth:** **ASP.NET Core Identity** with hashed passwords (PBKDF2/Argon2), the JwtBearer authentication handler, refresh tokens, rate limiting, HTTPS everywhere, secrets in environment variables / a secret store.
3. **Integrations:** Google Calendar/Gmail, WhatsApp Business API, Slack, Notion and smart-home hubs (Hue, locks, AC) behind per-user OAuth tokens stored encrypted; an LLM orchestration layer with tool-calling and approval guardrails on top of these endpoints.
4. **Alerts:** a background worker evaluates reminder/alert rules and sends **WhatsApp**, Slack and email notifications with escalation until acknowledged.
5. **Billing:** plans (Personal/Pro/Team) with Stripe Checkout + webhooks updating space plan state; demo-request leads flow into a CRM.
6. **Ops:** structured logging (Serilog), health checks, OpenAPI/Swagger, Docker + CI/CD.

Designed & built by **Mohamed Esmail · Front-End & Motion Designer**.
