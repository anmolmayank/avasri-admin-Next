# Avasri Admin — React effect, Next.js route type and test-runner fixes

## React Hooks lint

The five affected Owner/Property/Dashboard data loaders now schedule their requests through Promise callbacks. State updates occur only after the asynchronous operation settles, never synchronously in the effect body. Effects also have a cleanup guard so an old response cannot overwrite a newer route/search result or update an unmounted page.

Affected files:

- `src/components/admin/dashboard-overview.tsx`
- `src/components/admin/owner-detail-page.tsx`
- `src/components/admin/owner-management-page.tsx`
- `src/components/admin/property-detail-page.tsx`
- `src/components/admin/property-management-page.tsx`

## Next.js stale generated route types

The errors under `.next/types/validator.ts` and `.next/dev/types/validator.ts` are generated route validators, not application source errors. They still refer to removed `/agreements`, `/maintenance`, and `/tenants` pages.

`npm run typecheck` now runs `scripts/typecheck.mjs`, which:

1. Removes only `.next/types` and `.next/dev/types` (does not delete the entire `.next` build cache).
2. Runs `next typegen` to recreate the route definitions from the current App Router filesystem.
3. Runs `tsc --noEmit --incremental false` against the regenerated definitions.

## Test script

`npm run test:run` now runs Node's built-in test runner, requiring no added dependency. The initial 4 tests exercise the same directory query serializer used by the Owner and Property API calls: pagination defaults, supplied pagination, search trimming/encoding, and blank-search omission.

## Verification commands

```bash
npm ci
npm run typecheck
npm run lint
npm run test:run
npm run build
```

No dependencies or backend API contracts were changed.
