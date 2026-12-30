// Offline unit tests for the Part 3 `updateCustomer` slice.
// Run with `node --test tests/customers-update.test.mjs`.

import test from "node:test";
import assert from "node:assert/strict";
import { CustomerDomainError } from "../src/domain/customers/entities.ts";
import {
  parseCustomerId,
  validateUpdateCustomerInput,
} from "../src/domain/customers/rules.ts";
import { createUpdateCustomerUseCase } from "../src/application/customers/useCases.ts";

function makeFakeRepo(overrides = {}) {
  const calls = [];
  const repo = {
    calls,
    async existsById() {
      return true;
    },
    async findIdsByPhone() {
      return [];
    },
    async updateWithAuditLog(id, data) {
      calls.push({ id, data });
    },
    ...overrides,
  };
  return repo;
}

test("parseCustomerId accepts positive integers and rejects invalid ids", () => {
  assert.equal(parseCustomerId("12"), 12);
  assert.equal(parseCustomerId(5), 5);
  assert.throws(
    () => parseCustomerId(0),
    (err) => err instanceof CustomerDomainError && err.status === 400
  );
  assert.throws(
    () => parseCustomerId("abc"),
    (err) => err instanceof CustomerDomainError && err.status === 400
  );
});

test("validateUpdateCustomerInput trims fields and normalizes status", () => {
  assert.deepEqual(
    validateUpdateCustomerInput({
      full_name: "  Alice  ",
      phone_number: " 09123 ",
      status: "Active",
    }),
    { fullName: "Alice", phoneNumber: "09123", status: "Active" }
  );

  assert.equal(
    validateUpdateCustomerInput({
      full_name: "Bob",
      phone_number: "09456",
      status: "Pending",
    }).status,
    "Inactive"
  );

  assert.throws(
    () => validateUpdateCustomerInput({ full_name: "  ", phone_number: "09123", status: "Active" }),
    (err) => err instanceof CustomerDomainError && err.status === 400
  );
});

test("updateCustomer returns updated customer and persists trimmed values", async () => {
  const repo = makeFakeRepo({
    async findIdsByPhone() {
      return [7]; // same customer keeps own phone number
    },
  });
  const updateCustomer = createUpdateCustomerUseCase(repo);

  const result = await updateCustomer("7", {
    full_name: "  Alice Tun  ",
    phone_number: " 091234567 ",
    status: "Active",
  });

  assert.deepEqual(result, {
    customer_id: 7,
    full_name: "Alice Tun",
    phone_number: "091234567",
    status: "Active",
  });
  assert.deepEqual(repo.calls, [
    {
      id: 7,
      data: { fullName: "Alice Tun", phoneNumber: "091234567", status: "Active" },
    },
  ]);
});

test("updateCustomer throws 404 when customer does not exist", async () => {
  const repo = makeFakeRepo({
    async existsById() {
      return false;
    },
  });
  const updateCustomer = createUpdateCustomerUseCase(repo);

  await assert.rejects(
    () => updateCustomer(99, { full_name: "A", phone_number: "1", status: "Active" }),
    (err) => err instanceof CustomerDomainError && err.status === 404
  );
  assert.equal(repo.calls.length, 0);
});

test("updateCustomer throws 409 when another customer uses the phone number", async () => {
  const repo = makeFakeRepo({
    async findIdsByPhone() {
      return [12];
    },
  });
  const updateCustomer = createUpdateCustomerUseCase(repo);

  await assert.rejects(
    () => updateCustomer(7, { full_name: "Alice", phone_number: "09123", status: "Active" }),
    (err) => err instanceof CustomerDomainError && err.status === 409
  );
  assert.equal(repo.calls.length, 0);
});

test("updateCustomer propagates repository write errors", async () => {
  const boom = new Error("unavailable");
  const repo = makeFakeRepo({
    async updateWithAuditLog() {
      throw boom;
    },
  });
  const updateCustomer = createUpdateCustomerUseCase(repo);

  await assert.rejects(
    () => updateCustomer(7, { full_name: "Alice", phone_number: "09123", status: "Active" }),
    (err) => err === boom
  );
});
