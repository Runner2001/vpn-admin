// Offline unit tests for the remaining Part 3 Customers use cases:
// `createCustomer`, `renewCustomer`, and `listCustomers`.
// Run with `node --test tests/customers-workflows.test.mjs`.

import test from "node:test";
import assert from "node:assert/strict";
import { CustomerDomainError } from "../src/domain/customers/entities.ts";
import {
  filterCustomersBySearch,
  sortCustomersByIdDesc,
} from "../src/domain/customers/rules.ts";
import {
  createCreateCustomerUseCase,
  createListCustomersUseCase,
  createRenewCustomerUseCase,
} from "../src/application/customers/useCases.ts";

/* ---------- listCustomers ---------- */

test("listCustomers filters across id, name, phone, status and sorts descending", async () => {
  const sample = [
    { customer_id: 2, full_name: "Alice", phone_number: "09111", status: "Active" },
    { customer_id: 10, full_name: "Bob", phone_number: "09222", status: "Inactive" },
    { customer_id: 5, full_name: "Charlie", phone_number: "091119", status: "Active" },
  ];

  assert.deepEqual(
    sortCustomersByIdDesc(filterCustomersBySearch(sample, "09111")).map((c) => c.customer_id),
    [5, 2]
  );

  const listCustomers = createListCustomersUseCase({
    async listWithUsage() {
      return sample;
    },
  });

  const all = await listCustomers("  ");
  assert.deepEqual(all.map((c) => c.customer_id), [10, 5, 2]);

  const inactive = await listCustomers("inactive");
  assert.deepEqual(inactive.map((c) => c.customer_id), [10]);
});

/* ---------- createCustomer ---------- */

function makeCreateRepo(overrides = {}) {
  const calls = [];
  return {
    calls,
    async loadPrechecks() {
      return { plan: { id: 1, duration: 30 }, serverFound: true, serverActive: true, phoneExists: false };
    },
    async createPendingCustomerBundle(data, duration) {
      calls.push({ data, duration });
      return {
        customer: { customer_id: 11, full_name: data.fullName, phone_number: data.phoneNumber, status: "Inactive" },
        subscription_id: 12,
        payment: { payment_id: 13, payment_status: "pending" },
      };
    },
    ...overrides,
  };
}

test("createCustomer validates input and creates pending bundle", async () => {
  const repo = makeCreateRepo();
  const createCustomer = createCreateCustomerUseCase(repo);

  const result = await createCustomer({
    full_name: "  New User ",
    phone_number: " 09888 ",
    server_id: 2,
    plan_id: 1,
    amount: 10000,
    method: " KBZPay ",
  });

  assert.equal(result.customer.status, "Inactive");
  assert.equal(result.payment.payment_status, "pending");
  assert.equal(repo.calls[0].duration, 30);
  assert.deepEqual(repo.calls[0].data, {
    fullName: "New User",
    phoneNumber: "09888",
    serverId: 2,
    payment: { plan_id: 1, amount: 10000, method: "KBZPay" },
  });
});

test("createCustomer rejects missing plan, disabled server, and duplicate phone", async () => {
  const base = { full_name: "A", phone_number: "091", server_id: 1, plan_id: 1, amount: 5000, method: "Wave" };

  const noPlan = createCreateCustomerUseCase(
    makeCreateRepo({
      async loadPrechecks() {
        return { plan: null, serverFound: true, serverActive: true, phoneExists: false };
      },
    })
  );
  await assert.rejects(() => noPlan(base), (err) => err instanceof CustomerDomainError && err.status === 400);

  const disabledServer = createCreateCustomerUseCase(
    makeCreateRepo({
      async loadPrechecks() {
        return { plan: { id: 1, duration: 30 }, serverFound: true, serverActive: false, phoneExists: false };
      },
    })
  );
  await assert.rejects(() => disabledServer(base), (err) => err instanceof CustomerDomainError && err.status === 400);

  const dupPhone = createCreateCustomerUseCase(
    makeCreateRepo({
      async loadPrechecks() {
        return { plan: { id: 1, duration: 30 }, serverFound: true, serverActive: true, phoneExists: true };
      },
    })
  );
  await assert.rejects(() => dupPhone(base), (err) => err instanceof CustomerDomainError && err.status === 409);
});

/* ---------- renewCustomer ---------- */

function makeRenewRepo(overrides = {}) {
  const calls = [];
  return {
    calls,
    async loadPrechecks() {
      return { planFound: true, latestSubscriptionId: 9, hasPendingPayment: false };
    },
    async createRenewalPayment(customerId, subscriptionId, payment) {
      calls.push({ customerId, subscriptionId, payment });
      return 21;
    },
    ...overrides,
  };
}

test("renewCustomer creates pending renewal payment when eligible", async () => {
  const repo = makeRenewRepo();
  const renewCustomer = createRenewCustomerUseCase(repo);

  const result = await renewCustomer("4", { plan_id: 2, amount: 15000, method: "AYAPay" });

  assert.deepEqual(result, { payment: { payment_id: 21, payment_status: "pending" } });
  assert.deepEqual(repo.calls, [
    { customerId: 4, subscriptionId: 9, payment: { plan_id: 2, amount: 15000, method: "AYAPay" } },
  ]);
});

test("renewCustomer enforces 400, 404, and 409 guards", async () => {
  const pay = { plan_id: 1, amount: 5000, method: "KBZPay" };

  const badId = createRenewCustomerUseCase(makeRenewRepo());
  await assert.rejects(() => badId("bad", pay), (err) => err instanceof CustomerDomainError && err.status === 400);

  const noSub = createRenewCustomerUseCase(
    makeRenewRepo({
      async loadPrechecks() {
        return { planFound: true, latestSubscriptionId: null, hasPendingPayment: false };
      },
    })
  );
  await assert.rejects(() => noSub(4, pay), (err) => err instanceof CustomerDomainError && err.status === 404);

  const hasPending = createRenewCustomerUseCase(
    makeRenewRepo({
      async loadPrechecks() {
        return { planFound: true, latestSubscriptionId: 9, hasPendingPayment: true };
      },
    })
  );
  await assert.rejects(() => hasPending(4, pay), (err) => err instanceof CustomerDomainError && err.status === 409);
});
