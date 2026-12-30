// Offline unit tests for the Part 3 `deleteCustomer` slice.
// Run with `node --test tests/customers-delete.test.mjs`.

import test from "node:test";
import assert from "node:assert/strict";
import { CustomerDomainError } from "../src/domain/customers/entities.ts";
import { createDeleteCustomerUseCase } from "../src/application/customers/useCases.ts";

function makeFakeRepo(overrides = {}) {
  const deleted = [];
  return {
    deleted,
    async findTargetById(id) {
      return { id, fullName: "Alice" };
    },
    async loadDependencies() {
      return {
        activeKeyCount: 0,
        keyIds: [3],
        subscriptionIds: [4],
        paymentIds: [5],
      };
    },
    async deleteCascadeWithAuditLog(target, deps) {
      deleted.push({ target, deps });
    },
    ...overrides,
  };
}

test("deleteCustomer rejects invalid customer id with 400", async () => {
  const repo = makeFakeRepo();
  const deleteCustomer = createDeleteCustomerUseCase(repo);

  await assert.rejects(
    () => deleteCustomer("invalid"),
    (err) => err instanceof CustomerDomainError && err.status === 400
  );
  assert.equal(repo.deleted.length, 0);
});

test("deleteCustomer throws 404 when customer is not found", async () => {
  const repo = makeFakeRepo({
    async findTargetById() {
      return null;
    },
  });
  const deleteCustomer = createDeleteCustomerUseCase(repo);

  await assert.rejects(
    () => deleteCustomer(42),
    (err) => err instanceof CustomerDomainError && err.status === 404
  );
  assert.equal(repo.deleted.length, 0);
});

test("deleteCustomer throws 409 when customer has active access keys", async () => {
  const repo = makeFakeRepo({
    async loadDependencies() {
      return {
        activeKeyCount: 1,
        keyIds: [3],
        subscriptionIds: [4],
        paymentIds: [5],
      };
    },
  });
  const deleteCustomer = createDeleteCustomerUseCase(repo);

  await assert.rejects(
    () => deleteCustomer(7),
    (err) => err instanceof CustomerDomainError && err.status === 409
  );
  assert.equal(repo.deleted.length, 0);
});

test("deleteCustomer deletes target and dependencies when all keys are revoked", async () => {
  const repo = makeFakeRepo();
  const deleteCustomer = createDeleteCustomerUseCase(repo);

  const result = await deleteCustomer("7");

  assert.deepEqual(result, { customer_id: 7 });
  assert.deepEqual(repo.deleted, [
    {
      target: { id: 7, fullName: "Alice" },
      deps: {
        activeKeyCount: 0,
        keyIds: [3],
        subscriptionIds: [4],
        paymentIds: [5],
      },
    },
  ]);
});

test("deleteCustomer propagates repository errors", async () => {
  const boom = new Error("unavailable");
  const repo = makeFakeRepo({
    async deleteCascadeWithAuditLog() {
      throw boom;
    },
  });
  const deleteCustomer = createDeleteCustomerUseCase(repo);

  await assert.rejects(
    () => deleteCustomer(7),
    (err) => err === boom
  );
});
