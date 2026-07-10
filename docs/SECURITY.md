# Security, Privacy & Compliance Checklist

- [x] **Input validation** — every mutating endpoint validates its body with Zod (`server/src/db/schema.ts`,
      `middleware/validate.ts`); invalid input returns `400` with structured issues, never a stack trace.
- [x] **Rate limiting** — `express-rate-limit` applied to all `/api` routes (120 req/min/IP in dev; tune per
      environment via `docs/DEPLOYMENT.md`).
- [x] **Security headers** — `helmet()` applied at the app level.
- [x] **CORS** — configurable via `CORS_ORIGIN` env var; defaults to `*` for local dev only, must be locked
      down to the deployed frontend origin in production.
- [x] **Data minimization** — seed data is entirely synthetic. No real citizen names, phone numbers, emails,
      or precise addresses are collected; grievances store ward-level location only.
- [x] **Error handling** — centralized error handler (`middleware/errorHandler.ts`) never leaks stack traces
      to clients; 500s are logged server-side only.
- [x] **Secrets** — `.env` is gitignored; `.env.example` documents required vars with no real values.
- [ ] **Auth on admin endpoints** — this demo ships all endpoints as public reads/writes for ease of local
      evaluation. Before any real deployment, add an API-key or session check to `PATCH /api/grievances/:id`
      and any future admin routes (see `TODO` in `server/src/index.ts` for the recommended middleware
      insertion point).
- [ ] **Audit logging** — the `audit_logs` table exists in the schema but is not yet wired to every mutation.
      Recommended before production: log `actor`, `action`, and `targetId` on every PATCH/POST.
- [x] **Dependency hygiene** — no `eval`, no dynamic `require`, no shell-outs from user input anywhere in the
      request path.

This checklist is intentionally honest about what's demo-grade vs. production-ready — the two unchecked
items are the highest-priority additions before handling real citizen data.
