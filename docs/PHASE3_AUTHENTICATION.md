# Phase 3 — Authentication integration

## Goal

The independent Next.js Owner Admin application authenticates against the existing Express API. The backend remains the source of truth for identity, membership status, property roles, and every protected operation.

## Confirmed backend contract

- `POST /api/v1/auth/login` accepts `{ "email": string, "password": string }`.
- Login success is wrapped in `{ success, message, data }`; `data` contains `{ user, accessToken }`.
- `GET /api/v1/auth/me` requires `Authorization: Bearer <accessToken>` and returns the current identity plus `memberships` in `data`.
- Each membership includes `membershipId`, `propertyId`, `propertyName`, `role`, `status`, and `tenantId`.
- Roles are `owner` and `tenant`; statuses are `pending`, `active`, and `revoked`.
- Property-scoped endpoints require both a valid JWT and `X-Property-Id`. The backend resolves the user's active membership for that property and enforces its role.
- `GET /api/v1/properties` lists the authenticated user's memberships; this initial flow uses the `/auth/me` memberships returned by the confirmed auth contract.

## Session behavior

This learning phase intentionally matches the existing Vite app's browser storage keys: `accessToken`, `authUser`, and `selectedPropertyId`.

- On sign-in, the app stores the returned access token and identity and clears any previous property selection.
- One active Owner membership is selected automatically.
- Multiple active Owner memberships require an explicit property choice.
- Tenant-only, pending, revoked, or disabled accounts cannot enter the Owner Admin workspace.
- On reload, the app calls `/auth/me` to revalidate the token and refresh identity/memberships.
- A `401` clears the session. Network and server errors are shown without silently deleting a potentially valid token.
- Property-scoped API requests must opt into `propertyScoped: true`, which adds `X-Property-Id` from the selected property.

## Local environment

Create `.env.local` in the `avasri-admin` root:

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1
```

Restart Next.js after changing environment variables.

## CORS requirement for local development

The existing API originally allowed a single `CLIENT_URL`. The patch adds optional comma-separated `CLIENT_URLS` while retaining `CLIENT_URL` as a backward-compatible fallback.

Set the backend `.env` value to:

```dotenv
CLIENT_URL=http://localhost:5173
CLIENT_URLS=http://localhost:5173,http://localhost:3001
```

The origins must match the actual Vite and Next.js development URLs exactly, including scheme and port. Restart the API after changing `.env`.

## Important security notes

- Browser route guards and hidden buttons are usability controls only. All authorization must remain in Express middleware/services.
- The browser stores the JWT in `localStorage` here to match the current Vite implementation and to keep this learning integration simple. `localStorage` tokens are exposed to JavaScript and therefore increase the impact of XSS. Before production deployment, plan a move to secure, HttpOnly, SameSite cookies or a dedicated backend-for-frontend session architecture.
- `NEXT_PUBLIC_API_BASE_URL` is public configuration; never put secrets in variables prefixed `NEXT_PUBLIC_`.
- Different localhost ports are different browser origins. `localhost:5173` and `localhost:3001` do not share localStorage. Once both apps are served under a single reverse-proxy origin, the matching storage keys can be shared.
- Do not use a client-provided role or property ID as proof of access. The backend validates the membership on every property-scoped request.

## Verification

1. Start the Express API and verify `GET http://localhost:3000/health`.
2. Start Next.js with `npm run dev -- --port 3001`.
3. Sign in using an account with an active Owner membership.
4. Confirm a single Owner property opens `/dashboard` automatically.
5. Confirm multiple Owner properties open `/select-property` and require an explicit choice.
6. Confirm a Tenant-only account is sent to `/access-denied`.
7. Refresh `/dashboard`; the app should call `/auth/me` and restore the session.
8. Sign out; protected pages should redirect to `/login`.
9. Revoke the selected membership in the backend and verify the next property-scoped API request is rejected by the backend.

## Learning notes

- `AuthProvider` is a React Context provider: it makes the current browser session available to Client Components.
- `apiRequest` centralizes the base URL, authorization header, property header, and API error parsing.
- `AuthProviderGuard` protects the UI route and chooses a redirect; it does not replace backend authorization.
- The login page is a Client Component because it handles form state, user input, and navigation.
- The root layout remains a Server Component; only the provider boundary and interactive components are Client Components.
