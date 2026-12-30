// Offline unit tests for Part 4 Plans write use cases.
// Run with `node --test tests/plans-writes.test.mjs`.

import test from "node:test";
import assert from "node:assert/strict";
import { PlanDomainError } from "../src/domain/plans/entities.ts";
import { parsePlanId, parsePlanInput } from "../src/domain/plans/rules.ts";
import {
  createCreatePlanUseCase,
  createDeletePlanUseCase,
  createUpdatePlanUseCase,
} from "../src/application/plans/useCases.ts";

function makeWriteRepo(overrides = {}) {
  const calls = [];
  return {
    calls,
    async create(data) {
      calls.push({ op: "create", data });
      return 8;
    },
    async findNameById(id) {
      return id === 8 ? "Pro" : null;
    },
    async updateWithAuditLog(id, data) {
      calls.push({ op: "update", id, data });
    },
    async hasReferences() {
      return false;
    },
    async deleteWithAuditLog(id, name) {
      calls.push({ op: "delete", id, name });
    },
    ...overrides,
  };
}

test("parsePlanId and parsePlanInput enforce positive integers and valid fields", () => {
  assert.equal(parsePlanId("5"), 5);
  assert.throws(() => parsePlanId(0), (e) => e instanceof PlanDomainError && e.status === 400);
  assert.deepEqual(parsePlanInput({ name: " Starter ", price: 5000, duration: 30, dataLimit: 0 }), {
    name: "Starter",
    price: 5000,
    duration: 30,
    dataLimit: 0,
  });
  assert.throws(
    () => parsePlanInput({ name: "Bad", price: -1, duration: 30, dataLimit: 0 }),
    (e) => e instanceof PlanDomainError && e.status === 400
  );
  assert.throws(
    () => parsePlanInput({ name: "Bad", price: 1000, duration: 15.5, dataLimit: 0 }),
    (e) => e instanceof PlanDomainError && e.status === 400
  );
});

test("createPlan validates and returns created plan with assigned id", async () => {
  const repo = makeWriteRepo();
  const createPlan = createCreatePlanUseCase(repo);
  const result = await createPlan({ name: " Pro ", price: 15000, duration: 30, dataLimit: 200 });
  assert.deepEqual(result, { id: 8, name: "Pro", price: 15000, duration: 30, dataLimit: 200 });
  assert.equal(repo.calls.length, 1);
});

test("updatePlan enforces 404 for missing plan and persists valid changes", async () => {
  const repo = makeWriteRepo();
  const updatePlan = createUpdatePlanUseCase(repo);
  await assert.rejects(
    () => updatePlan(99, { name: "X", price: 1, duration: 1, dataLimit: 0 }),
    (e) => e instanceof PlanDomainError && e.status === 404
  );
  const updated = await updatePlan(8, { name: "Pro+", price: 20000, duration: 30, dataLimit: 300 });
  assert.deepEqual(updated, { id: 8, name: "Pro+", price: 20000, duration: 30, dataLimit: 300 });
});

test("deletePlan enforces 404 and 409 when referenced", async () => {
  const referenced = createDeletePlanUseCase(
    makeWriteRepo({ async hasReferences() { return true; } })
  );
  await assert.rejects(() => referenced(8), (e) => e instanceof PlanDomainError && e.status === 409);

  const repo = makeWriteRepo();
  const del = createDeletePlanUseCase(repo);
  await assert.rejects(() => del(99), (e) => e instanceof PlanDomainError && e.status === 404);
  assert.deepEqual(await del(8), { id: 8 });
  assert.deepEqual(repo.calls, [{ op: "delete", id: 8, name: "Pro" }]);
});
