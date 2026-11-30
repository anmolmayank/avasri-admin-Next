/**
 * Serialize only the filters supported by GET /admin/activity-logs.
 * The backend expects camelCase public query keys and translates them to the
 * FastAPI service's snake_case query parameters.
 */
export function buildActivityLogQuery(query = {}) {
  const params = new URLSearchParams({
    skip: String(query.skip ?? 0),
    limit: String(query.limit ?? 20),
  });

  for (const key of ["propertyId", "actorId", "actorRole", "action"]) {
    const value = query[key]?.trim();
    if (value) params.set(key, value);
  }

  return params.toString();
}
