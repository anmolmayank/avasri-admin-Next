# Activity Log UI integration

## Admin route and security

The Admin UI uses:

- `GET /api/v1/admin/activity-logs`
- `GET /api/v1/admin/activity-logs/:activityId`

Both routes require the authenticated global `platform_admin` role. The Admin frontend uses its namespaced `avasriAdminAccessToken` Bearer token and does not send `X-Property-Id`.

## List query

| Query | Purpose | Validation |
|---|---|---|
| `skip` | Number of rows to skip | Integer, minimum 0, default 0 |
| `limit` | Rows per page | Integer, 1–100, default 20 |
| `propertyId` | Filter by property | Optional string, maximum 100 |
| `actorId` | Filter by actor | Optional string, maximum 100 |
| `actorRole` | Filter by recorded role | `platform_admin`, `owner`, `tenant`, `unassigned` |
| `action` | Filter by exact action name | Optional string, maximum 100 |

The backend maps the public query names to the FastAPI service's snake_case query names. The action predicate is exact-match, not a free-text search.

## Response data

List `data`:

```json
{
  "items": [
    {
      "id": "string",
      "property_id": "string or null",
      "actor_id": "string",
      "actor_role": "platform_admin | owner | tenant | unassigned",
      "action": "string",
      "description": "string",
      "target_type": "string or null",
      "target_id": "string or null",
      "created_at": "ISO datetime"
    }
  ],
  "total": 0
}
```

The API wraps this in the standard success envelope `{ success, message, data, meta }`.

## Scope boundary

Activity events are recorded for Owner, Tenant, and Platform Admin actions. The list and detail read routes in this API snapshot are global and protected by `requirePlatformAdmin`. Do not use them from the Owner/Tenant frontend. Those workspaces need separate authenticated read endpoints that enforce property scope for Owners and self/tenant scope for Tenants before their UIs can display activity feeds.
