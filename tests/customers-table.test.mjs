// Offline unit tests for customer table filter, sort, and pagination logic.
// Run with `node --test tests/customers-table.test.mjs`.

import test from "node:test";
import assert from "node:assert/strict";
import {
  CUSTOMER_FILTER_CONFIG,
  CUSTOMER_PAGE_SIZE,
  filterCustomers,
  filterCustomersBySearch,
  paginateCustomers,
  queryCustomers,
  sortCustomers,
} from "../src/domain/customers/rules.ts";

function customer(id, overrides = {}) {
  return {
    customer_id: id,
    full_name: `Customer ${id}`,
    phone_number: `09${String(id).padStart(8, "0")}`,
    status: "Active",
    plan_name: "Basic",
    server_name: "Singapore 1",
    expires_at: "2027-01-31",
    ...overrides,
  };
}

const sample = [
  customer(1, { full_name: "Zaw Min", status: "Inactive", plan_name: "Pro", server_name: "Tokyo 1", expires_at: "2027-03-01" }),
  customer(2, { full_name: "Aung Min", status: "Active", plan_name: "Basic", server_name: "Singapore 1", expires_at: "2027-01-31" }),
  customer(3, { full_name: "Su Su Hlaing", status: "Active", plan_name: "Pro", server_name: "Singapore 1", expires_at: null }),
  customer(4, { full_name: "Kyaw Zin", status: "Active", plan_name: "Basic", server_name: "Tokyo 1", expires_at: "2027-02-15" }),
];

test("customer filter configuration lists status, plan, and server", () => {
  assert.deepEqual(
    CUSTOMER_FILTER_CONFIG.map((entry) => entry.key),
    ["status", "plan", "server"]
  );
});

test("filterCustomers applies configured filters and ignores empty values", () => {
  assert.deepEqual(
    filterCustomers(sample, { status: "Active" }).map((item) => item.customer_id),
    [2, 3, 4]
  );
  assert.deepEqual(
    filterCustomers(sample, { status: "Active", plan: "Pro" }).map((item) => item.customer_id),
    [3]
  );
  assert.deepEqual(
    filterCustomers(sample, { plan: "Pro", server: "Tokyo 1" }).map((item) => item.customer_id),
    [1]
  );
  assert.deepEqual(
    filterCustomers(sample, { status: "", plan: "", server: "" }).map((item) => item.customer_id),
    [1, 2, 3, 4]
  );

  const input = [sample[0]];
  const result = filterCustomers(input, {});
  assert.notEqual(result, input);
  assert.equal(input.length, 1);
});

test("sortCustomers orders by name without mutating input", () => {
  const input = [...sample];
  const sorted = sortCustomers(input, "name");
  assert.deepEqual(
    sorted.map((item) => item.full_name),
    ["Aung Min", "Kyaw Zin", "Su Su Hlaing", "Zaw Min"]
  );
  assert.deepEqual(input.map((item) => item.customer_id), [1, 2, 3, 4]);
});

test("sortCustomers orders by expiry with missing dates last", () => {
  const sorted = sortCustomers(sample, "expiry");
  assert.deepEqual(
    sorted.map((item) => item.customer_id),
    [2, 4, 1, 3]
  );
});

test("paginateCustomers handles 0, 1, 10, and 11+ rows", () => {
  assert.deepEqual(paginateCustomers([], 1), {
    items: [],
    page: 1,
    pageSize: CUSTOMER_PAGE_SIZE,
    totalItems: 0,
    totalPages: 1,
    from: 0,
    to: 0,
  });

  const one = paginateCustomers([customer(1)], 1);
  assert.equal(one.items.length, 1);
  assert.equal(one.totalPages, 1);
  assert.equal(one.from, 1);
  assert.equal(one.to, 1);

  const ten = paginateCustomers(sample, 1, 10);
  assert.equal(ten.items.length, 4);
  assert.equal(ten.totalPages, 1);

  const eleven = Array.from({ length: 11 }, (_, index) => customer(index + 1));
  const firstPage = paginateCustomers(eleven, 1, 10);
  assert.equal(firstPage.items.length, 10);
  assert.equal(firstPage.totalPages, 2);
  assert.equal(firstPage.from, 1);
  assert.equal(firstPage.to, 10);

  const secondPage = paginateCustomers(eleven, 2, 10);
  assert.equal(secondPage.items.length, 1);
  assert.equal(secondPage.from, 11);
  assert.equal(secondPage.to, 11);
});

test("paginateCustomers clamps pages so deletes keep the current page valid", () => {
  const beforeDelete = Array.from({ length: 11 }, (_, index) => customer(index + 1));
  const pageTwo = paginateCustomers(beforeDelete, 2, 10);
  assert.equal(pageTwo.page, 2);

  const afterDelete = beforeDelete.slice(0, 10);
  const clamped = paginateCustomers(afterDelete, 2, 10);
  assert.equal(clamped.page, 1);
  assert.equal(clamped.totalPages, 1);
  assert.equal(clamped.items.length, 10);

  assert.equal(paginateCustomers(afterDelete, 99, 10).page, 1);
  assert.equal(paginateCustomers(afterDelete, 0, 10).page, 1);
});

test("queryCustomers follows filter then sort then paginate order", () => {
  const many = Array.from({ length: 12 }, (_, index) =>
    customer(index + 1, {
      full_name: index % 2 === 0 ? `Alpha ${index}` : `Beta ${index}`,
      status: index < 8 ? "Active" : "Inactive",
      plan_name: index % 3 === 0 ? "Pro" : "Basic",
    })
  );

  const result = queryCustomers(many, {
    search: "alpha",
    filters: { status: "Active", plan: "Basic" },
    sort: "name",
    page: 1,
    pageSize: 2,
  });

  // Active + Basic + Alpha means indexes 2, 4 (0-based even, < 8, not divisible by 3).
  assert.equal(result.totalItems, 2);
  assert.deepEqual(
    result.items.map((item) => item.customer_id),
    [3, 5]
  );
  assert.equal(result.from, 1);
  assert.equal(result.to, 2);
  assert.equal(result.totalPages, 1);

  const searchedIds = filterCustomersBySearch(sample, "su").map((item) => item.customer_id);
  assert.deepEqual(searchedIds, [3]);
});
