# Avasri Admin — live Owner and Property management integration

This update replaces the Phase 2 static workspace placeholders with live Platform Admin data views. It continues to use the existing Next.js 16 App Router, MUI theme, Admin auth provider, and shared Express API. It does not create a second database, seed fake records, or access MongoDB from the browser.

## Screens

- `/dashboard` — live Owner and Property totals plus the five most recently returned directory records.
- `/owners` — searchable and paginated Owner directory; create an Owner without a Property or create an Owner with the first Property; reissue an activation credential for a pending Owner.
- `/owners/:ownerId` — Owner details, onboarding status and Property memberships.
- `/properties` — searchable and paginated platform Property directory; create a Property and assign an existing Owner.
- `/properties/:propertyId` — Property details and existing Owner memberships; assign another eligible account as Owner.
- `/activity-logs` — read-only, searchable-by-supported-filters, paginated platform audit history with per-event details.
- `/activate-account` — public Owner activation page from Phase 3; this is not an Admin sign-in route.

The old Tenants, Agreements and Maintenance placeholders were removed from the Platform Admin navigation and route tree. Those resources are property-scoped Owner functions in the current API contract; this Admin API patch does not expose global Platform Admin endpoints for them. They should not be populated by calling Owner endpoints with a Platform Admin token.

## Required backend API

The UI uses these existing Platform Admin routes:

- `GET /api/v1/admin/owners?page=1&limit=20&search=`
- `POST /api/v1/admin/owners`
- `GET /api/v1/admin/owners/:ownerId`
- `POST /api/v1/admin/owners/:ownerId/activation-credential`
- `POST /api/v1/admin/onboarding/owner-with-property`
- `GET /api/v1/admin/properties?page=1&limit=20&search=`
- `GET /api/v1/admin/properties/:propertyId`
- `POST /api/v1/admin/properties`
- `POST /api/v1/admin/properties/:propertyId/owners`
- `GET /api/v1/admin/activity-logs?skip=0&limit=20&propertyId=&actorId=&actorRole=&action=`
- `GET /api/v1/admin/activity-logs/:activityId`

These are defined by the Avasri Owner/Property Onboarding Phase 2 API patch. Apply that patch to the existing `avasri-api` repository and restart the API. The backend must mount `adminOwnerRoutes` at `/api/v1/admin` and the connected MongoDB database must be the one containing your Avasri users, OwnerOnboarding, PropertyMembership and Property documents.

Owner activation is handled by the Phase 3 endpoint `POST /api/v1/auth/owner/activate` and is public; it does not grant Admin access.

## Environment

Create/update `.env.local` in `avasri-admin`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_OWNER_APP_URL=http://localhost:5173/login
```

Set `NEXT_PUBLIC_OWNER_APP_URL` to the actual Owner application sign-in URL. Restart Next.js after changing environment values.

The Node API must allow the Admin origin in CORS. For local development, configure the existing API `.env` with:

```env
CLIENT_URL=http://localhost:5173
CLIENT_URLS=http://localhost:5173,http://localhost:3001
```

This requires the API's multi-origin CORS configuration (`env.clientUrls`). If the API snapshot still uses only `CLIENT_URL`/`env.clientUrl`, apply the existing `avasri-api-cors-fix-overlay.zip` first. Restart Node after changing `.env`. Do not use `*` together with credentials.

## Why a directory can be empty

The UI does not add sample/demo records. It reads what the API finds in MongoDB:

- Owner directory includes accounts referenced by `OwnerOnboarding` or by Owner (`role: "owner"`) memberships. An account that only exists in `users` without an Owner onboarding record or Owner membership is not an Owner directory entry.
- Property directory includes all Property documents.
- Dashboard totals are returned by those directory APIs; recent rows come from their first page.

Therefore, if an endpoint responds successfully with `total: 0`, the data is not present in the database that the API is connected to, or Owner memberships/onboarding records have not been created. If the UI shows a network/404/401/403 error, follow the error message and verify API URL, backend patch, Admin login token and CORS rather than inserting fake UI data.

## Apply

Extract the full updated project ZIP into a separate folder first, compare it with your current working tree, then copy the updated `src` tree and this README. Keep your `.env.local`, `.git`, package files and any local changes.

Run:

```bash
npm ci
npm run typecheck
npm run lint
npm run test:run
npm run build
npm run dev
```

`npm run typecheck` clears only the generated Next.js route-type folders, runs `next typegen` against the current App Router, and then runs `tsc --noEmit`. This prevents stale `.next/types` or `.next/dev/types` validators from referencing removed route files. `npm run test:run` uses Node's built-in test runner and currently covers the Admin directory query-string serializer; expand the suite as more business logic is extracted into testable modules.

The Admin project's `dev` and `start` scripts bind Next.js to port **3001** so they do not collide with the Express API on port **3000**. Open `http://localhost:3001`, sign in using an active Platform Admin account, then open Dashboard, Owners and Properties. The Admin routes use the existing `Authorization: Bearer <Admin JWT>` session. They do not use `X-Property-Id` because they are global Platform Admin operations.

## Data integrity and security

- No data is mocked, hardcoded as database values, or auto-seeded.
- Admin reads and writes go through the authenticated Express API.
- Owner creation shows the one-time temporary password only in the successful no-store API response; the UI presents it in a one-time dialog and does not persist it.
- Reissuing an activation credential is only offered for pending Owner accounts. The backend remains authoritative for expiry, rate limits and authorization.
- Existing Owner/Property records are not mutated by merely opening a page.


## Activity Log integration

The Activity Logs page consumes the Platform Admin audit routes from the latest API:

- List: `GET /api/v1/admin/activity-logs`
- Detail: `GET /api/v1/admin/activity-logs/:activityId`
- Supported list query fields: `skip`, `limit`, `propertyId`, `actorId`, `actorRole`, and `action`.
- The list response's `data` object contains `items` and `total`.
- Each event contains `id`, `property_id`, `actor_id`, `actor_role`, `action`, `description`, `target_type`, `target_id`, and `created_at`.

The route is protected by `authenticate` and `requirePlatformAdmin`. The Admin client sends the namespaced Platform Admin Bearer token and does not send `X-Property-Id`, because this is a global audit view. The UI is read-only: audit events are immutable and there are no create, edit, or delete controls.

The backend records activity for Platform Admin, Owner, and Tenant actions. The global list route intentionally exposes cross-property audit data only to Platform Admins. Owner/Tenant activity feeds require separate server-side, property-scoped/self-scoped read routes and must not reuse the global Admin endpoint.
