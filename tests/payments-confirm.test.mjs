// Offline unit tests for the Part 5 `confirmPayment` 3-step saga.
// Run with `node --test tests/payments-confirm.test.mjs`.

import test from "node:test";
import assert from "node:assert/strict";
import {
  BYTES_PER_GB,
  PaymentDomainError,
} from "../src/domain/payments/entities.ts";
import {
  buildOutlineKeyName,
  computePlanBytes,
  computeSubscriptionDates,
  isStalePaymentClaim,
  parsePaymentId,
} from "../src/domain/payments/rules.ts";
import { createConfirmPaymentUseCase } from "../src/application/payments/useCases.ts";

/* ---------- Domain rules ---------- */

test("parsePaymentId accepts integers and rejects non-integers", () => {
  assert.equal(parsePaymentId("15"), 15);
  assert.throws(
    () => parsePaymentId("abc"),
    (e) => e instanceof PaymentDomainError && e.status === 400
  );
  assert.throws(
    () => parsePaymentId(1.5),
    (e) => e instanceof PaymentDomainError && e.status === 400
  );
});

test("isStalePaymentClaim checks the 2-minute timeout only for processing status", () => {
  const now = Date.parse("2027-01-01T12:00:00.000Z");
  assert.equal(isStalePaymentClaim("pending", "2020-01-01T00:00:00.000Z", now), false);
  assert.equal(isStalePaymentClaim("processing", "2027-01-01T11:59:00.000Z", now), false);
  assert.equal(isStalePaymentClaim("processing", "2027-01-01T11:57:59.000Z", now), true);
  assert.equal(isStalePaymentClaim("processing", null, now), true);
});

test("computePlanBytes and buildOutlineKeyName match legacy behavior", () => {
  assert.equal(computePlanBytes(0), null);
  assert.equal(computePlanBytes(null), null);
  assert.equal(computePlanBytes(10), 10 * BYTES_PER_GB);
  assert.equal(buildOutlineKeyName("A".repeat(130), 7).length, 120);
});

test("computeSubscriptionDates extends active renewal from current expiry", () => {
  const now = new Date("2027-01-01T00:00:00.000Z");
  const renewal = computeSubscriptionDates({
    isRenewal: true,
    existingStartDate: "2026-12-01T00:00:00.000Z",
    existingExpiryDate: "2027-01-10T00:00:00.000Z",
    planDurationDays: 30,
    now,
  });
  assert.equal(renewal.startDate, "2026-12-01T00:00:00.000Z");
  assert.equal(renewal.expiryDate.toISOString(), "2027-02-09T00:00:00.000Z");

  const expiredRenewal = computeSubscriptionDates({
    isRenewal: true,
    existingStartDate: "2026-11-01T00:00:00.000Z",
    existingExpiryDate: "2026-12-01T00:00:00.000Z",
    planDurationDays: 30,
    now,
  });
  assert.equal(expiredRenewal.expiryDate.toISOString(), "2027-01-31T00:00:00.000Z");
});

/* ---------- Application saga tests ---------- */

function makeHarness({ existingKey = null, planDataLimit = 50, overrides = {} } = {}) {
  const events = [];
  const persistence = {
    async claimPayment(pid) {
      events.push(["claim", pid]);
      return { id: pid, subscriptionId: 10, planId: 2, type: existingKey ? "Renewal" : "New" };
    },
    async loadContext() {
      events.push(["loadContext"]);
      return {
        subscription: {
          id: 10,
          customerId: 5,
          planId: 2,
          serverId: 1,
          startDate: "2026-12-01T00:00:00.000Z",
          expiryDate: "2027-01-10T00:00:00.000Z",
        },
        customer: { id: 5, fullName: "Alice" },
        plan: { id: 2, name: "Standard", duration: 30, dataLimit: planDataLimit },
        existingKey,
        server: { id: 1, name: "SG-1", apiUrl: "https://example.invalid/secret" },
      };
    },
    async allocateAccessKeyId() {
      events.push(["allocate"]);
      return 99;
    },
    async commitConfirmation(input) {
      events.push(["commit", input]);
    },
    async releaseClaim(pid) {
      events.push(["releaseClaim", pid]);
    },
    invalidateCache() {
      events.push(["invalidate"]);
    },
    generatePublicToken() {
      return "tok_generated";
    },
    ...overrides.persistence,
  };

  const outlineClient = {
    async getUsageBytes(id, opts) {
      events.push(["getUsage", id, opts]);
      return 1234;
    },
    async removeDataLimit(id) {
      events.push(["removeLimit", id]);
    },
    async setDataLimit(id, bytes) {
      events.push(["setLimit", id, bytes]);
    },
    async createKey(name) {
      events.push(["createKey", name]);
      return { id: "outline-7", accessUrl: "ss://example" };
    },
    async deleteKey(id) {
      events.push(["deleteKey", id]);
    },
    ...overrides.outline,
  };

  const useCase = createConfirmPaymentUseCase({
    persistence,
    outline: { forServer: () => outlineClient },
    now: () => new Date("2027-01-01T00:00:00.000Z"),
    logCleanupError: () => {},
  });

  return { events, useCase };
}

test("confirmPayment new key runs claim -> createKey -> setLimit -> allocate -> commit", async () => {
  const { events, useCase } = makeHarness({ existingKey: null, planDataLimit: 50 });

  const result = await useCase(42);

  assert.equal(result.payment_id, 42);
  assert.equal(result.outline_key_id, "outline-7");
  assert.equal(result.public_token, "tok_generated");
  assert.equal(result.simulated, false);
  assert.deepEqual(
    events.map((e) => e[0]),
    ["claim", "loadContext", "createKey", "setLimit", "allocate", "commit"]
  );
  assert.equal(events[3][2], 50 * BYTES_PER_GB);
});

test("confirmPayment renewal extends existing key and keeps public token", async () => {
  const { events, useCase } = makeHarness({
    existingKey: {
      id: 77,
      serverId: 1,
      outlineKeyId: "ok-1",
      accessUrl: "ss://existing",
      publicToken: "tok_existing",
    },
    planDataLimit: 20,
  });

  const result = await useCase(43);

  assert.equal(result.public_token, "tok_existing");
  assert.equal(result.expires_at, "2027-02-09T00:00:00.000Z");
  assert.deepEqual(
    events.map((e) => e[0]),
    ["claim", "loadContext", "getUsage", "setLimit", "commit"]
  );
  assert.equal(events[3][2], 1234 + 20 * BYTES_PER_GB);
});

test("confirmPayment unlimited renewal removes Outline data limit", async () => {
  const { events, useCase } = makeHarness({
    existingKey: {
      id: 77,
      serverId: 1,
      outlineKeyId: "ok-1",
      accessUrl: "ss://existing",
      publicToken: "tok_existing",
    },
    planDataLimit: 0,
  });

  await useCase(44);
  assert.ok(events.some((e) => e[0] === "removeLimit" && e[1] === "ok-1"));
});

test("confirmPayment concurrent claim failure does not call Outline or release claim", async () => {
  const { events, useCase } = makeHarness({
    overrides: {
      persistence: {
        async claimPayment() {
          throw new PaymentDomainError(409, "Someone else is confirming this payment right now");
        },
      },
    },
  });

  await assert.rejects(
    () => useCase(45),
    (e) => e instanceof PaymentDomainError && e.status === 409
  );
  assert.deepEqual(events, []);
});

test("confirmPayment failure after createKey releases claim, deletes key, invalidates, and rethrows", async () => {
  const boom = new Error("batch commit failed");
  const { events, useCase } = makeHarness({
    existingKey: null,
    overrides: {
      persistence: {
        async commitConfirmation() {
          throw boom;
        },
      },
    },
  });

  await assert.rejects(() => useCase(46), (e) => e === boom);
  assert.deepEqual(
    events.map((e) => e[0]),
    ["claim", "loadContext", "createKey", "setLimit", "allocate", "releaseClaim", "deleteKey", "invalidate"]
  );
});

test("confirmPayment unlinked subscription fails 409 and releases claim", async () => {
  const { events, useCase } = makeHarness({
    overrides: {
      persistence: {
        async claimPayment(pid) {
          events.push(["claim", pid]);
          return { id: pid, subscriptionId: null, type: "New" };
        },
      },
    },
  });

  await assert.rejects(
    () => useCase(47),
    (e) => e instanceof PaymentDomainError && e.status === 409
  );
  assert.deepEqual(
    events.map((e) => e[0]),
    ["claim", "releaseClaim", "invalidate"]
  );
});
