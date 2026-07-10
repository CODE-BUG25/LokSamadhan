<<<<<<< HEAD
# LokSaarthi Civic AI Platform

**AI that listens, predicts, and helps cities act.**

LokSaarthi combines two systems on one platform:

- **NagarVaani** — a multilingual (12-language) grievance resolution pipeline that translates, classifies,
  drafts a formal response to, and routes citizen complaints.
- **AquaSentinel** — an InSAR + ML groundwater early-warning system that forecasts ward-level depletion risk
  with confidence bands, 12 months out.

This repo is a fully working local demo: a typed Express API backed by SQLite (via Drizzle ORM), and a
React + Vite + TypeScript + Tailwind frontend, seeded with realistic synthetic data so every screen works out
of the box with no external API keys.

### What's new

- **Voice grievances.** Tap the mic on the NagarVaani page, speak a complaint in any of 12 languages, and it
  transcribes and registers itself automatically — no typing, no submit button. Uses the browser's built-in
  Web Speech API (Chrome/Edge on desktop or Android; not supported in Firefox/Safari, where the UI falls back
  to a note pointing you to text input).
- **National Coverage.** A new `/coverage` page lists all 28 Indian states and their major districts, with a
  consistent (currently synthetic) risk score per district — the same generation pattern the 9 fully-modeled
  demo wards use, ready to be swapped for real per-district sensor data.
- **Redesigned visual system.** A distinct type system (Fraunces display serif + Inter body + JetBrains Mono
  for data/stats), a signature 24-spoke "chakra" motif used both ambiently in the hero and functionally as
  the pipeline/mic processing indicator, and a third accent color (teal "aquifer") that visually separates
  AquaSentinel from NagarVaani's saffron while both stay tied to the indigo trust color.

---

## Quick start

**Prerequisites:** Node.js 20+ and npm 10+.

```bash
git clone <this-repo>
cd loksaarthi
npm install
npm run seed        # populates SQLite with 9 wards + 12 multilingual grievances
npm run dev:all      # starts the API (port 4000) and the web app (port 5173)
```

Open **http://localhost:5173**. The Vite dev server proxies `/api/*` to the Express server automatically —
no CORS setup needed for local dev.

### Other useful commands

| Command | What it does |
|---|---|
| `npm run dev:server` | Run only the API (`http://localhost:4000`) |
| `npm run dev:client` | Run only the frontend (`http://localhost:5173`) |
| `npm run seed` | Reset and reseed the SQLite database |
| `npm run typecheck` | Typecheck both packages |
| `npm run test` | Run the server's Vitest + Supertest suite |
| `npm run build` | Production build of both packages |

---

## Architecture

```
loksaarthi/
├── server/                  Express + TypeScript API
│   ├── src/
│   │   ├── db/               Drizzle schema, SQLite client, migrations, seed script
│   │   ├── routes/           grievances, groundwater, stats — + colocated tests
│   │   ├── pipeline/         NagarVaani rule-based pipeline (translate → classify → draft → route)
│   │   ├── middleware/       Zod validation, centralized error handling
│   │   └── index.ts          App entrypoint (helmet, cors, rate limiting, routes)
│   └── data/loksaarthi.db    SQLite file (created on first run, gitignored)
│
├── client/                  React + Vite + TypeScript + Tailwind
│   └── src/
│       ├── components/       Navbar, Footer, HeroBanner, MapView, TimeseriesChart,
│       │                     PipelineVisualizer, GrievanceCard, LanguageToggle, ui.tsx
│       ├── pages/             Home, NagarVaani, Grievances, AquaSentinel, WardDetail, Research, About
│       └── lib/                Typed API client, language + design constants
│
├── ml/                       Reproducible AquaSentinel training notebook + requirements + Dockerfile
├── docs/                     Deployment, ML/LLM integration, and security notes
└── .github/workflows/        CI (lint, typecheck, test, build)
```

### Why SQLite instead of Postgres for the demo?

The product brief calls for Postgres + Redis in production. For a **local, zero-config demo** that any
reviewer can run in under a minute, this repo uses `better-sqlite3` behind the same Drizzle ORM API and an
in-memory TTL cache standing in for Redis. Swapping either is a small, contained change — see
[`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the exact steps (Drizzle's Postgres dialect, `ioredis`, and
`docker-compose.yml` are all included/stubbed for that path).

---

## API overview

All endpoints are under `/api`. Full contract examples in [`docs/API.md`](docs/API.md).

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Liveness check |
| GET | `/api/grievances` | Paginated list, filter by `status`, `wardId`, `q` |
| POST | `/api/grievances` | Create + auto-classify a grievance |
| GET | `/api/grievances/:id` | Grievance detail |
| PATCH | `/api/grievances/:id` | Update status/department/category |
| POST | `/api/grievances/process` | Run the pipeline without persisting (used by the live demo) |
| GET | `/api/groundwater/wards` | List all wards with risk level |
| GET | `/api/groundwater/wards/:id` | Ward detail + readings + predictions |
| GET | `/api/groundwater/readings?wardId=` | Historical timeseries |
| GET | `/api/groundwater/predictions?wardId=` | Forecast with confidence bands |
| POST | `/api/groundwater/predict` | Lightweight inference stub |
| GET | `/api/stats/platform` | Landing-page summary counters |

Every request body is validated with Zod (`server/src/db/schema.ts` + route-level schemas); invalid input
returns `400` with a structured `issues` array.

---

## Testing

```bash
npm run test
```

Covers: grievance validation, pipeline classification correctness, grievance creation + retrieval, ward
detail (including cache-hit/miss behavior), and 404 handling. See `server/src/routes/*.test.ts`.

---

## Design system

- **Primary:** deep indigo `#1f2a6b` (trust) · **Accent:** warm saffron `#f59e0b` (civic energy)
- **Risk colors:** green (Low) → yellow (Moderate) → orange (High) → red (Critical)
- **Type:** Poppins for display/headings, Inter for body text
- 8px spacing baseline, WCAG AA contrast, visible focus rings, `prefers-reduced-motion` respected throughout

Full token reference in `client/tailwind.config.js`.

---

## Privacy & data

This deployment runs entirely on **seeded, synthetic data** — 9 illustrative wards and 12 sample
multilingual grievances. No real citizen PII is collected, stored, or transmitted. See
[`docs/SECURITY.md`](docs/SECURITY.md) for the full checklist.

---

## Extending to a real LLM pipeline

The shipped NagarVaani pipeline is a deterministic, dependency-free stand-in so the platform runs fully
offline with no API keys — see `server/src/pipeline/nagarvaani.ts`. The response shape is identical to what
a real LLM-backed pipeline would return, so swapping in the Anthropic API is a drop-in change. Steps in
[`docs/ML_AND_LLM.md`](docs/ML_AND_LLM.md).

---

## License

MIT — see [`LICENSE`](LICENSE). Portions of this codebase were generated with AI assistance.
=======
# LokSamadhan
An AI-powered civic grievance platform that helps citizens register, track, and resolve public issues through an intuitive interface. Features smart complaint categorization, real-time tracking, multilingual support, and data-driven insights for improved governance.
>>>>>>> d521def88fd9a73133a944ef67edcf6645a52ac3
