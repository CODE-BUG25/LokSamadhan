# Deployment Guide

## Local development (default)

Covered in the root `README.md` — `npm install && npm run seed && npm run dev:all`. Uses SQLite
(`server/data/loksaarthi.db`) and an in-process cache, so there is nothing to provision.

## Docker Compose (Postgres + Redis + API)

`docker-compose.yml` at the repo root brings up Postgres and Redis for a production-shaped local
environment. To point the API at Postgres instead of SQLite:

1. Add `pg` and `drizzle-orm/node-postgres` to `server/package.json`.
2. Swap the schema's `sqlite-core` import for `pg-core` (column types map almost 1:1 — `text` stays `text`,
   `real` becomes `doublePrecision`, `sqliteTable` becomes `pgTable`).
3. Point `server/src/db/client.ts` at `process.env.DATABASE_URL` using `drizzle-orm/node-postgres`.
4. Run `drizzle-kit generate` + `drizzle-kit push` instead of the raw-SQL bootstrap in `migrate.ts`.

```bash
docker compose up -d       # postgres + redis
DATABASE_URL=postgres://loksaarthi:loksaarthi@localhost:5432/loksaarthi npm run dev:server
```

## Redis caching

`server/src/routes/groundwater.ts` uses an in-memory `Map` with a 60s TTL as a Redis stand-in. To use real
Redis: install `ioredis`, replace the `cache.get/set` calls with `redis.get/set(key, JSON.stringify(data), "EX", 60)`,
and parse on read. The cache-hit/miss (`_cached`) response field is preserved either way, which the test
suite in `groundwater.test.ts` already asserts against.

## Frontend → Vercel

```bash
cd client && npm run build   # outputs client/dist
```
Deploy `client/dist` to Vercel (or any static host). Set `VITE_API_BASE_URL` and update `client/src/lib/api.ts`
to use it instead of the relative `/api` proxy path used in dev.

## API → Render / Fly / any Node host

```bash
cd server && npm run build   # outputs server/dist
node server/dist/index.js
```
Required env vars: `PORT`, `DATABASE_PATH` (or `DATABASE_URL` if migrated to Postgres), `CORS_ORIGIN` (set to
your deployed frontend origin).

## CI/CD

`.github/workflows/ci.yml` runs typecheck, test, and build on every push/PR. Wire a deploy job after the
`build` job using your host's CLI/action, gated on `main` and behind repository secrets (`RENDER_API_KEY`,
`VERCEL_TOKEN`, etc. — never commit these).
