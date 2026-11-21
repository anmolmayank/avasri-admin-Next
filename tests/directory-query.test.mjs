import assert from "node:assert/strict";
import test from "node:test";
import { buildDirectoryQuery } from "../src/lib/admin/directory-query.mjs";

test("uses default pagination values", () => {
  assert.equal(buildDirectoryQuery(), "page=1&limit=20");
});

test("preserves supplied page and limit", () => {
  assert.equal(buildDirectoryQuery({ page: 3, limit: 50 }), "page=3&limit=50");
});

test("trims and URL-encodes search text", () => {
  assert.equal(
    buildDirectoryQuery({ page: 2, limit: 10, search: "  SA Residency & Homes  " }),
    "page=2&limit=10&search=SA+Residency+%26+Homes",
  );
});

test("omits empty or whitespace-only search values", () => {
  assert.equal(buildDirectoryQuery({ search: "   " }), "page=1&limit=20");
});
