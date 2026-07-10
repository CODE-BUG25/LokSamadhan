# Contributing to LokSaarthi

Thanks for your interest in improving LokSaarthi! This guide covers local setup, coding standards, and the
PR process.

## Local setup

```bash
npm install
npm run seed
npm run dev:all
```

See the root `README.md` for the full command reference.

## Coding standards

- **TypeScript strict mode** is on in both packages — don't add `any` without a comment explaining why.
- **Validation lives at the boundary.** Every new mutating API route needs a Zod schema in
  `server/src/db/schema.ts` (or route-local) passed through `validateBody()`.
- **Components stay presentational.** Data fetching happens in pages via React Query; components in
  `client/src/components/` should receive data as props.
- **Accessibility is not optional.** New interactive elements need a visible focus state, an accessible
  name (`aria-label` or visible text), and keyboard operability — see `MapView.tsx` for the pattern used on
  the SVG ward polygons.
- **Match the design tokens** in `client/tailwind.config.js` rather than hardcoding hex values.

## Testing

Add or update a test in `server/src/routes/*.test.ts` for any API behavior change. Run `npm run test`
before opening a PR.

## Commit / PR process

1. Fork and branch from `main`.
2. Keep PRs focused — one feature or fix per PR.
3. Run `npm run typecheck && npm run test && npm run build` locally before pushing.
4. Open a PR describing what changed and why; link any related issue.
5. CI (`.github/workflows/ci.yml`) must pass before merge.

## Reporting issues

Please include: steps to reproduce, expected vs. actual behavior, and your Node.js version.
