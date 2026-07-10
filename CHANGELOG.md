# Changelog

All notable changes to this project are documented here.
Format based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [1.1.0] — 2026-07-10

### Added
- Voice-driven grievance submission on the NagarVaani page using the Web Speech API — speaking a complaint
  transcribes it and registers it automatically, with live interim-transcript feedback and a graceful
  fallback message on unsupported browsers.
- National Coverage page (`/coverage`): all 28 Indian states with their major districts, searchable and
  filterable by region, each with a deterministic synthetic risk profile.
- Redesigned visual identity: Fraunces/Inter/JetBrains Mono type system, a signature 24-spoke "chakra"
  motif reused as a processing/listening indicator, and a teal "aquifer" accent color distinguishing
  AquaSentinel surfaces from NagarVaani's saffron.

## [1.0.0] — 2026-07-10

### Added
- Initial public release of the LokSaarthi Civic AI Platform.
- **NagarVaani**: offline, deterministic multilingual (12-language) grievance pipeline — translate,
  classify, draft response, route — with a live interactive demo page.
- **AquaSentinel**: 9 seeded wards with 36 months of historical groundwater readings and a 12-month
  forecast with confidence bands, rendered as an interactive SVG risk map and per-ward timeseries chart.
- Grievance management page with search, status filtering, pagination, and a detail drawer.
- Typed Express API (grievances, groundwater, stats) with Zod validation and centralized error handling.
- Drizzle ORM schema (SQLite for local dev; Postgres migration path documented).
- Vitest + Supertest integration test suite.
- GitHub Actions CI (typecheck, test, build).
- Docker Compose for a production-shaped Postgres + Redis + API stack.
- Reproducible AquaSentinel training notebook (LightGBM, rolling-origin backtest, quantile forecasts).
- Full documentation set: README, API reference, deployment guide, LLM integration guide, security
  checklist, contributing guide.
