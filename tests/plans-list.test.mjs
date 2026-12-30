// Offline unit tests for the Part 2 Plans list reference slice.
// Run with `node --test tests/plans-list.test.mjs`.

import test from "node:test";
import assert from "node:assert/strict";
import { sortPlansById } from "../src/domain/plans/rules.ts";
import { createListPlansUseCase } from "../src/application/plans/useCases.ts";
import {
  createFirestorePlanReadRepository,
  mapPlanRecordToEntity,
} from "../src/infrastructure/firebase/planRepository.ts";

test("sortPlansById orders plans ascending by id without mutating input", () => {
  const input = [
    { id: 3, name: "Pro", price: 15000, duration: 30, dataLimit: 200 },
    { id: 1, name: "Basic", price: 5000, duration: 30, dataLimit: 50 },
    { id: 2, name: "Unlimited", price: 25000, duration: 30, dataLimit: 0 },
  ];

  const sorted = sortPlansById(input);

  assert.deepEqual(
    sorted.map((p) => p.id),
    [1, 2, 3]
  );
  assert.deepEqual(
    input.map((p) => p.id),
    [3, 1, 2]
  );
});

test("createListPlansUseCase returns domain-sorted plans from the port", async () => {
  const fakeRepo = {
    async list() {
      return [
        { id: 10, name: "Team", price: 30000, duration: 30, dataLimit: 500 },
        { id: 2, name: "Starter", price: 7000, duration: 30, dataLimit: 100 },
      ];
    },
  };

  const listPlans = createListPlansUseCase(fakeRepo);
  const result = await listPlans();

  assert.deepEqual(
    result.map((p) => p.id),
    [2, 10]
  );
});

test("createListPlansUseCase returns an empty array when repository is empty", async () => {
  const listPlans = createListPlansUseCase({ async list() { return []; } });
  assert.deepEqual(await listPlans(), []);
});

test("createListPlansUseCase propagates repository failures", async () => {
  const boom = new Error("permission-denied");
  const listPlans = createListPlansUseCase({
    async list() {
      throw boom;
    },
  });

  await assert.rejects(() => listPlans(), (err) => err === boom);
});

test("mapPlanRecordToEntity normalizes types and defaults missing dataLimit to 0", () => {
  const mapped = mapPlanRecordToEntity({
    id: 4,
    name: "Monthly",
    price: "10000",
    duration: "30",
  });

  assert.deepEqual(mapped, {
    id: 4,
    name: "Monthly",
    price: 10000,
    duration: 30,
    dataLimit: 0,
  });
});

test("createFirestorePlanReadRepository maps loaded records through the adapter", async () => {
  const repo = createFirestorePlanReadRepository(async () => [
    { id: 5, name: "Standard", price: 12000, duration: 30, dataLimit: 150 },
    { id: 1, name: "Free", price: 0, duration: 7, dataLimit: undefined },
  ]);

  const plans = await repo.list();

  assert.deepEqual(plans, [
    { id: 5, name: "Standard", price: 12000, duration: 30, dataLimit: 150 },
    { id: 1, name: "Free", price: 0, duration: 7, dataLimit: 0 },
  ]);
});
