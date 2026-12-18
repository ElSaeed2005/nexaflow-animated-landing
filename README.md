# NexaFlow — Animated SaaS Landing Page

A dark, premium **animated landing page concept** for a fictional SaaS analytics product, built as a front-end portfolio project. The page sells one clear service: a high-end animated landing page with a live-looking dashboard, scroll-driven motion, and pricing — the kind of page startups use to convert visitors into trial signups.

> **Portfolio concept.** NexaFlow is a fictional product created for this project. All metrics, prices and brand names on the page are illustrative. Designed & built by **Mohamed Esmail · Front-End & Motion Designer**.

## Screenshots

| Desktop hero | Mobile hero |
|---|---|
| ![Desktop hero](screenshots/desktop-hero.png) | ![Mobile hero](screenshots/mobile-hero.png) |

Full page: ![Full page](screenshots/desktop-full.png)

## Features

- **Word-by-word hero headline** animation with gradient text (GSAP)
- **Dashboard mockup built in pure HTML/CSS** — stat cards with animated counters and a growing bar chart
- **Logo marquee** with edge fade
- **Scroll reveals** on every section (GSAP ScrollTrigger)
- **Phone mockup** with parallax scroll movement and a progress ring
- **Pricing tiers** with a highlighted popular plan
- Fully **responsive** (desktop → mobile), semantic HTML, ARIA labels on visual mockups
- **Graceful fallback**: if GSAP fails to load or the user prefers reduced motion, all content is shown statically with final counter/chart values

## Tech stack

- HTML5 (semantic markup)
- CSS3 (custom design system with CSS variables, grid/flex layout, responsive breakpoints)
- Vanilla JavaScript
- [GSAP 3](https://gsap.com/) + ScrollTrigger (loaded from CDN)
- Inter font (Google Fonts)

No build step and no framework — open it and it runs.

## Run locally

Option 1 — Python (no install):

```bash
cd nexaflow-animated-landing
python3 -m http.server 5173
# open http://localhost:5173
```

Option 2 — npm:

```bash
npm start          # same Python server via package.json
# or
npm run serve      # npx serve
```

> An internet connection is needed for the GSAP CDN and Google Fonts. Without it, the page still renders fully, just without animation.

## Project structure

```
nexaflow-animated-landing/
├── index.html            # semantic markup, links CSS/JS/assets
├── css/
│   └── style.css         # design system + layout + responsive rules
├── js/
│   └── main.js           # GSAP animations: headline, counters, chart, reveals, parallax
├── assets/
│   ├── favicon.svg       # browser tab icon
│   ├── logo.svg          # NexaFlow logo mark
│   └── og-cover.svg      # social share cover (1200×630)
├── screenshots/
│   ├── desktop-hero.png  # 1440×1000
│   ├── desktop-full.png  # full page
│   └── mobile-hero.png   # 390×844
├── package.json          # start/serve scripts
└── README.md
```

## Credits

Designed & built by **Mohamed Esmail** — Front-End & Motion Designer.
Available for animated landing pages, Arabic RTL websites, and motion graphics.
