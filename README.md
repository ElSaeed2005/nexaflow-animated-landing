# JARVIS — Multi-Page AI Assistant Website + ASP.NET Core API Backend

A dark, premium **multi-page website concept** for **JARVIS**, a fictional AI assistant that answers, schedules, writes, reminds and automates — built as a **full-stack portfolio project**: eight GSAP-animated pages (home, features, pricing, demo, login, dashboard, about, contact) sharing one design system, plus a real ASP.NET Core Web API backend (.NET 8, zero external NuGet packages) that serves activity metrics behind token auth, captures demo/contact leads and stores alert rules.

> **Portfolio concept.** JARVIS here is a fictional product created for this project — **not affiliated with Marvel or Disney**. All metrics, the case study, testimonials, research figures, prices and brand names on the page are illustrative. Designed & built by **Mohamed Esmail · Front-End & Motion Designer**.

## Screenshots

| Home | Dashboard (usage) |
|---|---|
| ![Desktop hero](screenshots/desktop-hero.png) | ![Dashboard](screenshots/dashboard.png) |

| Pricing | Mobile home |
|---|---|
| ![Pricing](screenshots/pricing.png) | ![Mobile hero](screenshots/mobile-hero.png) |

Full home page: ![Full page](screenshots/desktop-full.png)

## Pages

| Page | What it does |
|---|---|
| `index.html` | Home — hero voice orb + typed chat, proof strip, how it works, features preview, case study, pricing teaser |
| `features.html` | Full capability deep-dive (voice, calendar, drafting, smart office, research, Arabic/English) with mini chat demos |
| `pricing.html` | Pricing tiers, full comparison table, pricing FAQ |
| `demo.html` | Book-a-demo form posting to the .NET `/api/demo-requests` endpoint (email fallback offline) |
| `login.html` | Demo login against `/api/auth/login`; token in `sessionStorage`, redirects to dashboard |
| `dashboard.html` | Blink-style settings/usage app: sidebar, credits ring + usage bars, usage-trends chart, activity log table, alerts list + create-alert form (`/api/alerts`), spaces (`/api/workspaces`); sample-data fallback when logged out/offline |
| `about.html` | Mission, values, timeline, illustrative team |
| `contact.html` | Contact cards + form posting to the API (email fallback offline) |

Shared header/footer with active-link state and a mobile menu on every page.

## Features

- **Word-by-word hero headline** animation with gradient text (GSAP)
- **Animated voice orb** — layered pulsing rings + GSAP waveform timeline — beside a **typed chat mockup** (Arabic + English conversation, staggered bubbles, looping)
- **"JARVIS at work" activity dashboard** built in HTML/CSS: animated counters (tasks completed, hours saved, % handled solo), growing bar chart, staggered activity-feed rows, and a **usage/credits panel** (SVG ring progress + usage bars filling on scroll)
- **Blink-style micro-interactions**: magnetic hover buttons, cursor-following spotlight + gradient-border glow on cards, scrubbed parallax between orb card and dashboard, varied-easing scroll reveals (`back.out` cards, `power3/power4` copy)
- **Trust-building content depth**: proof strip with specific numbers, 3-step "how it works", a case study with measured results (11.4 hrs saved/lead/week, 90 days), 5 named testimonials with a metric each, a research section with animated survey bars, and an objection-handling FAQ accordion
- **Book-a-demo form** that POSTs to the .NET backend (`/api/demo-requests`) with validation, success reference ID, and a graceful prefilled-email fallback when the API is offline (e.g. GitHub Pages)
- **Logo marquee**, phone mockup with parallax, pricing tiers (Personal / Pro / Team)
- Fully **responsive** (desktop → mobile), semantic HTML, ARIA labels, `prefers-reduced-motion` respected everywhere (static chat, no magnetic/spotlight, instant bars)
- **Graceful fallback**: if GSAP fails to load, all content shows statically with final counter/chart values
- **Live API data**: on `localhost` the activity counters/chart load from the backend API (demo auto-login); on GitHub Pages the page uses built-in demo numbers with no errors
- **REST API backend** (`backend/NexaFlow.Api/`, folder name kept from the original repo): ASP.NET Core Web API (.NET 8) — controllers, dependency injection, auth with HMAC-signed tokens, metrics, spaces, persistent alert rules and demo-request leads

## Tech stack

- HTML5 (semantic markup)
- CSS3 (custom design system with CSS variables, grid/flex layout, responsive breakpoints)
- Vanilla JavaScript
- [GSAP 3](https://gsap.com/) + ScrollTrigger (loaded from CDN)
- Inter font (Google Fonts)
- Hand-authored SVG assets (orb logo, favicon, OG cover, case-study / research / demo visuals — no stock dependency)
- ASP.NET Core Web API (.NET 8) for the backend — **zero external NuGet packages**, only the shared framework
- JSON file data layer (`backend/NexaFlow.Api/Data/db.json`) behind a `DataStore` service, ready to swap for EF Core + PostgreSQL/SQL Server

No front-end build step — open it and it runs. The backend needs the [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0).

## Run locally

**Front-end only** (pages with demo numbers, forms fall back to email):

```bash
cd nexaflow-animated-landing
npm start                  # python3 -m http.server 5173
# open http://localhost:5173
```

**Full-stack** (activity numbers + demo form served by the API):

```bash
npm run api                # terminal 1: dotnet run --project backend/NexaFlow.Api (API at http://localhost:4000)
npm start                  # terminal 2: site at http://localhost:5173 (try /login.html -> /dashboard.html)
# or both together:
npm run dev
```

Demo login for the API (public demo credentials, see `backend/README.md`):

```
Email:    demo@jarvis.ai
Password: demo1234
```

> An internet connection is needed for the GSAP CDN and Google Fonts. Without it, the page still renders fully, just without animation.

## Backend API

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | — | Service status |
| POST | `/api/auth/login` | — | Returns a signed Bearer token |
| GET | `/api/metrics/overview` | Bearer | Tasks completed, hours saved, % handled solo |
| GET | `/api/metrics/growth` | Bearer | 12-week activity series |
| GET | `/api/workspaces` | Bearer | Spaces (personal / office / home) |
| GET/POST | `/api/alerts` | Bearer | List / create alert rules (persisted) |
| POST | `/api/demo-requests` | — | Book-a-demo lead (validated, persisted, 201 + id) |
| GET | `/api/demo-requests` | Bearer | List demo requests |

Full docs, curl examples and the production scaling path (EF Core + PostgreSQL/SQL Server, ASP.NET Identity/JWT, calendar/WhatsApp/smart-home integrations, LLM orchestration with approval guardrails): [`backend/README.md`](backend/README.md).

## Project structure

```
nexaflow-animated-landing/   # folder/repo name kept; product is JARVIS
├── index.html            # home page
├── features.html         # capability deep-dive with mini demos
├── pricing.html          # tiers + comparison table + pricing FAQ
├── demo.html             # book-a-demo form -> .NET API
├── login.html            # demo login -> dashboard
├── dashboard.html        # usage/credits app page (sidebar, alerts, spaces)
├── about.html            # mission, timeline, team
├── contact.html          # contact cards + form
├── css/
│   └── style.css         # design system + layout + responsive + micro-interactions
├── js/
│   └── main.js           # GSAP animations, typed chat, FAQ, demo form, live API data
├── assets/
│   ├── favicon.svg       # orb browser tab icon
│   ├── logo.svg          # JARVIS orb logo mark
│   ├── og-cover.svg      # social share cover (1200×630)
│   ├── case-study-visual.svg  # case-study results dashboard visual
│   ├── research-visual.svg    # research report chart visual
│   └── demo-visual.svg        # book-a-demo calendar visual
├── screenshots/
│   ├── desktop-hero.png  # home, 1440×1000
│   ├── desktop-full.png  # home full page
│   ├── dashboard.png     # dashboard usage page
│   ├── pricing.png       # pricing page
│   └── mobile-hero.png   # home, 390×844
├── backend/              # ASP.NET Core Web API (.NET 8)
│   ├── README.md         # API docs + curl examples
│   └── NexaFlow.Api/     # project folder name kept; namespaces are Jarvis.Api
│       ├── Program.cs    # host, DI, CORS, request logging, JSON 404
│       ├── Controllers/  # Health, Auth, Metrics, Workspaces, Alerts, DemoRequests
│       ├── Models/       # Database, User, Workspace, Metrics, Alert, DemoRequest, DTOs
│       ├── Services/     # AuthService (HMAC tokens), DataStore, RequireAuth
│       ├── Data/db.json  # seeded demo data
│       └── appsettings.json # Urls localhost:4000, demo signing key
├── package.json          # start / api / dev scripts
└── README.md
```

## Credits

Designed & built by **Mohamed Esmail** — Front-End & Motion Designer.
Available for animated landing pages, Arabic RTL websites, and motion graphics.
