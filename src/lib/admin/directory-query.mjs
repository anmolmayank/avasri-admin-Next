/**
 * Serialize Admin directory pagination/search options into a query string.
 * This module is deliberately dependency-free so it can be tested with Node's
 * built-in test runner without booting the Next.js runtime.
 */
export function buildDirectoryQuery(query = {}) {
  const params = new URLSearchParams();
  params.set("page", String(query.page ?? 1));
  params.set("limit", String(query.limit ?? 20));

  const search = typeof query.search === "string" ? query.search.trim() : "";
  if (search) params.set("search", search);

  return params.toString();
}
