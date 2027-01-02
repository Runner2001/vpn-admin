// Offline unit tests for Part 4 Subscriptions use cases & domain rules.
// Run with `node --test tests/subscriptions.test.mjs`.

import test from "node:test";
import assert from "node:assert/strict";
import { SubscriptionDomainError } from "../src/domain/subscriptions/entities.ts";
import {
  querySubscriptions,
  deriveSubscriptionStatus,
  findStaleSubscriptionIds,
  sortSubscriptionsByExpiryDesc,
  validateUpdateSubscriptionInput,
} from "../src/domain/subscriptions/rules.ts";
import {
  createDeleteSubscriptionUseCase,
  createListSubscriptionsUseCase,
  createUpdateSubscriptionUseCase,
} from "../src/application/subscriptions/useCases.ts";

const DAY_MS = 24 * 60 * 60 * 1000;

test("deriveSubscriptionStatus computes Active, Expiring Soon, Expired, Revoked", () => {
  const now = Date.parse("2026-12-30T00:00:00.000Z");
  assert.equal(deriveSubscriptionStatus("active", new Date(now + 10 * DAY_MS).toISOString(), now), "Active");
  assert.equal(deriveSubscriptionStatus("active", new Date(now + 3 * DAY_MS).toISOString(), now), "Expiring Soon");
  assert.equal(deriveSubscriptionStatus("active", new Date(now - 1000).toISOString(), now), "Expired");
  assert.equal(deriveSubscriptionStatus("canceled", new Date(now + 10 * DAY_MS).toISOString(), now), "Revoked");
  assert.equal(deriveSubscriptionStatus("pending", new Date(now + 10 * DAY_MS).toISOString(), now), "Pending");
});

test("findStaleSubscriptionIds finds only expired active or pending rows", () => {
  const now = Date.parse("2026-12-30T00:00:00.000Z");
  const ids = findStaleSubscriptionIds(
    [
      { id: 1, status: "active", expiryDate: "2026-12-20T00:00:00.000Z" },
      { id: 2, status: "pending", expiryDate: "2026-12-29T00:00:00.000Z" },
      { id: 3, status: "canceled", expiryDate: "2026-12-01T00:00:00.000Z" },
      { id: 4, status: "active", expiryDate: "2027-01-10T00:00:00.000Z" },
    ],
    now
  );
  assert.deepEqual(ids, [1, 2]);
});

test("validateUpdateSubscriptionInput rejects bad dates/status and normalizes valid input", () => {
  const valid = validateUpdateSubscriptionInput({
    plan_id: 2,
    startDate: "2026-12-01",
    expiryDate: "2026-12-31",
    status: "ACTIVE",
  });
  assert.equal(valid.planId, 2);
  assert.equal(valid.status, "active");

  assert.throws(
    () => validateUpdateSubscriptionInput({ plan_id: 0, startDate: "2026-12-01", expiryDate: "2026-12-31", status: "active" }),
    (e) => e instanceof SubscriptionDomainError && e.status === 400
  );
  assert.throws(
    () => validateUpdateSubscriptionInput({ plan_id: 1, startDate: "bad", expiryDate: "2026-12-31", status: "active" }),
    (e) => e instanceof SubscriptionDomainError && e.status === 400
  );
  assert.throws(
    () => validateUpdateSubscriptionInput({ plan_id: 1, startDate: "2026-12-01", expiryDate: "2026-12-31", status: "unknown" }),
    (e) => e instanceof SubscriptionDomainError && e.status === 400
  );
});

function makeSubRepo(overrides = {}) {
  const calls = [];
  return {
    calls,
    async listWithFreshStatuses() {
      return [
        { id: 1, customer: "A", plan: "Basic", planId: 1, startDate: "2026-01-01", expiryDate: "2026-02-01", status: "Expired", rawStatus: "expired" },
        { id: 3, customer: "C", plan: "Pro", planId: 2, startDate: "2026-12-01", expiryDate: "2027-01-01", status: "Active", rawStatus: "active" },
        { id: 2, customer: "B", plan: "Pro", planId: 2, startDate: "2026-12-01", expiryDate: "2027-01-01", status: "Active", rawStatus: "active" },
      ];
    },
    async existsById(id) {
      return id === 3;
    },
    async findPlanNameById(id) {
      return id === 2 ? "Pro" : null;
    },
    async updateWithAuditLog(id, data, planName) {
      calls.push({ op: "update", id, data, planName });
    },
    async hasActiveAccessKey() {
      return false;
    },
    async deleteWithAuditLog(id) {
      calls.push({ op: "delete", id });
    },
    ...overrides,
  };
}

test("listSubscriptions sorts by expiry date desc then id desc", async () => {
  const list = createListSubscriptionsUseCase(makeSubRepo());
  const rows = await list();
  assert.deepEqual(rows.map((r) => r.id), [3, 2, 1]);
  assert.deepEqual(sortSubscriptionsByExpiryDesc(rows).map((r) => r.id), [3, 2, 1]);
});

test("querySubscriptions searches and filters only subscription fields", () => {
  const rows = [
    { id: 1, customer: "Aung", plan: "Basic", startDate: "2026-01-01", expiryDate: "2026-03-01", status: "Active", rawStatus: "active" },
    { id: 2, customer: "Mya", plan: "Pro", startDate: "2026-02-01", expiryDate: "2026-04-01", status: "Expired", rawStatus: "expired" },
    { id: 3, customer: "Thant", plan: "Pro", startDate: "2026-03-01", expiryDate: "2026-05-01", status: "Active", rawStatus: "active" },
  ];

  assert.deepEqual(
    querySubscriptions(rows, {
      search: "mya",
      filters: { plan: "Pro", status: "Expired" },
    }).items.map((row) => row.id),
    [2]
  );
  assert.deepEqual(
    querySubscriptions(rows, { search: "rawStatus" }).items,
    []
  );
});

test("querySubscriptions sorts by customer and expiry and paginates ten rows", () => {
  const rows = Array.from({ length: 12 }, (_, index) => ({
    id: index + 1,
    customer: `Customer ${String(12 - index).padStart(2, "0")}`,
    plan: index % 2 === 0 ? "Basic" : "Pro",
    startDate: "2026-01-01",
    expiryDate: `2026-${String(index + 1).padStart(2, "0")}-01`,
    status: "Active",
  }));

  const defaultPage = querySubscriptions(rows);
  assert.equal(defaultPage.pageSize, 10);
  assert.equal(defaultPage.totalItems, 12);
  assert.deepEqual(defaultPage.items.map((row) => row.id), [12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);

  assert.deepEqual(
    querySubscriptions(rows, { sort: "expiry-asc", page: 2 }).items.map((row) => row.id),
    [11, 12]
  );
  assert.equal(
    querySubscriptions(rows, { sort: "customer" }).items[0]?.customer,
    "Customer 01"
  );
});

test("updateSubscription enforces 404 checks and updates valid subscription", async () => {
  const repo = makeSubRepo();
  const update = createUpdateSubscriptionUseCase(repo);

  await assert.rejects(
    () => update(99, { plan_id: 2, startDate: "2026-12-01", expiryDate: "2026-12-31", status: "active" }),
    (e) => e instanceof SubscriptionDomainError && e.status === 404
  );
  await assert.rejects(
    () => update(3, { plan_id: 99, startDate: "2026-12-01", expiryDate: "2026-12-31", status: "active" }),
    (e) => e instanceof SubscriptionDomainError && e.status === 404
  );
  assert.deepEqual(
    await update(3, { plan_id: 2, startDate: "2026-12-01", expiryDate: "2026-12-31", status: "active" }),
    { id: 3 }
  );
  assert.equal(repo.calls.length, 1);
  assert.equal(repo.calls[0].planName, "Pro");
});

test("deleteSubscription enforces 404 and 409 active key guard", async () => {
  const blocked = createDeleteSubscriptionUseCase(
    makeSubRepo({ async hasActiveAccessKey() { return true; } })
  );
  await assert.rejects(() => blocked(3), (e) => e instanceof SubscriptionDomainError && e.status === 409);

  const repo = makeSubRepo();
  const del = createDeleteSubscriptionUseCase(repo);
  await assert.rejects(() => del(99), (e) => e instanceof SubscriptionDomainError && e.status === 404);
  assert.deepEqual(await del(3), { id: 3 });
  assert.deepEqual(repo.calls, [{ op: "delete", id: 3 }]);
});
