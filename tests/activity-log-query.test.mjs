import test from "node:test";
import assert from "node:assert/strict";
import { buildActivityLogQuery } from "../src/lib/admin/activity-log-query.mjs";

test("uses the API pagination defaults", () => {
  const params = new URLSearchParams(buildActivityLogQuery());
  assert.equal(params.get("skip"), "0");
  assert.equal(params.get("limit"), "20");
});

test("serializes all supported Admin Activity Log filters", () => {
  const params = new URLSearchParams(buildActivityLogQuery({
    skip: 20,
    limit: 50,
    propertyId: " property-123 ",
    actorId: " actor-456 ",
    actorRole: "tenant",
    action: " MAINTENANCE_TICKET_CREATED ",
  }));

  assert.equal(params.get("skip"), "20");
  assert.equal(params.get("limit"), "50");
  assert.equal(params.get("propertyId"), "property-123");
  assert.equal(params.get("actorId"), "actor-456");
  assert.equal(params.get("actorRole"), "tenant");
  assert.equal(params.get("action"), "MAINTENANCE_TICKET_CREATED");
});

test("omits empty optional filters", () => {
  const params = new URLSearchParams(buildActivityLogQuery({
    propertyId: " ",
    actorId: "",
    actorRole: "",
    action: "   ",
  }));

  assert.equal([...params.keys()].sort().join(","), "limit,skip");
});
