# Owner Activation — Avasri Admin Next.js integration

This patch integrates the public Owner invitation activation flow into the existing **Avasri Admin** Next.js 16 App Router application. It preserves the existing platform-admin authentication boundary.

## Route and behavior

- Public route: `/activate-account` (under `src/app/(auth)/activate-account`).
- The route is intentionally outside the protected `(workspace)` route group.
- The form collects the registered email, temporary password, permanent password and confirmation.
- The browser validates the API's password rules: at least 12 characters, no more than 72 UTF-8 bytes, and permanent password different from the temporary password.
- It calls `POST /auth/owner/activate` against `NEXT_PUBLIC_API_BASE_URL`.
- On success, the form clears credentials and tells the Owner to sign in through the **Owner application**. It does not send the Owner to the Admin login, because `/auth/admin/login` is restricted to platform administrators.
- The Admin login page retains its `platform_admin`-only behavior and now links invited Owners to the activation route.

## Public request security

The activation request uses the existing `apiRequest` client with `{ authenticated: false }`. The API client now explicitly removes both `Authorization` and `X-Property-Id` for public requests, so a stale Admin token or caller-supplied property header cannot leak into the activation request. The request body contains only `email`, `temporaryPassword` and `newPassword`; it does not include `confirmPassword`, user IDs or roles.

## Environment

Create or update `.env.local` in the `avasri-admin` project root:

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1
```

Optionally configure the Owner application's sign-in URL so the success panel can provide a direct button:

```dotenv
NEXT_PUBLIC_OWNER_APP_URL=http://localhost:5173/login
```

Use the actual Owner application URL in your environment. `NEXT_PUBLIC_OWNER_APP_URL` is public browser configuration and must never contain a secret. The success screen only renders this link for `https:` URLs or localhost `http:` URLs.

Restart Next.js after changing either environment variable.

## Backend prerequisites

The Express API must expose the Phase 3 public route:

```http
POST /api/v1/auth/owner/activate
Content-Type: application/json

{
  "email": "owner@example.com",
  "temporaryPassword": "one-time-credential",
  "newPassword": "a-new-permanent-password"
}
```

The backend remains responsible for invitation expiry, attempt limits, one-time use, transaction safety, account activation, membership activation and token invalidation. The UI is not an authorization boundary.

Ensure API CORS configuration allows the exact Admin origin, including scheme and port (for example `http://localhost:3001`). If the API is configured through `CLIENT_URLS`, include the Admin origin there and restart the API.

## Apply

This archive is a full project snapshot based on the uploaded `Avasri-admin.zip`. Back up or commit your working tree before replacing files. Preserve your local `.env*` files and `.git` directory; they are not part of this archive.

## Checks

Run from the project root after restoring dependencies:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

The uploaded project does not include `node_modules`. Dependency installation could not be completed offline in the validation environment because one locked package was not cached, so no full typecheck, lint or Next.js production build is claimed for this patch.

## Manual verification

1. Start the API and the Next.js Admin app.
2. Open `/activate-account` directly in a private browser window and refresh it.
3. Submit a valid temporary credential for a pending invited Owner.
4. Confirm the success state appears and all password fields are cleared.
5. Sign in through the Owner application using the new password.
6. Try an expired, consumed or locked credential and verify the API's safe error is displayed.
7. Store an unrelated Admin token and property ID in local storage, submit an activation request, and inspect the network request. It must contain neither `Authorization` nor `X-Property-Id`.
8. Confirm platform Admin sign-in and protected workspace routes still behave as before.
