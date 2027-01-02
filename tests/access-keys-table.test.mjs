import test from "node:test";
import assert from "node:assert/strict";
import {
  ACCESS_KEY_PAGE_SIZE,
  queryAccessKeys,
} from "../src/domain/accessKeys/tableRules.ts";

const accessKeys = [
  {
    id: 1,
    customer: "Zin",
    keyName: "Zin primary",
    server: "Yangon",
    outlineKeyId: "outline-1",
    dataLimitGB: 100,
    usedGB: 10,
    remainingGB: 90,
    status: "Active",
    accessUrl: "ss://private-access-link",
    publicToken: "private-public-token",
  },
  {
    id: 3,
    customer: "Mya",
    keyName: "Mya secondary",
    server: "Mandalay",
    outlineKeyId: "outline-3",
    dataLimitGB: 0,
    usedGB: null,
    remainingGB: null,
    status: "Active",
    accessUrl: "ss://another-private-link",
    publicToken: "another-private-token",
  },
  {
    id: 2,
    customer: "Aung",
    keyName: "Aung work",
    server: "Yangon",
    outlineKeyId: "outline-2",
    dataLimitGB: 50,
    usedGB: 40,
    remainingGB: 10,
    status: "Revoked",
    accessUrl: "ss://revoked-link",
    publicToken: null,
  },
];

test("queryAccessKeys searches key details but excludes access URLs and public tokens", () => {
  assert.deepEqual(
    queryAccessKeys(accessKeys, { search: "outline-3" }).items.map((key) => key.id),
    [3],
  );
  assert.deepEqual(queryAccessKeys(accessKeys, { search: "private-access-link" }).items, []);
  assert.deepEqual(queryAccessKeys(accessKeys, { search: "private-public-token" }).items, []);
});

test("queryAccessKeys intersects status and server filters using loaded values", () => {
  assert.deepEqual(
    queryAccessKeys(accessKeys, {
      filters: { status: "Active", server: "Yangon" },
    }).items.map((key) => key.id),
    [1],
  );
});

test("queryAccessKeys sorts by ID, customer, and usage with unknown usage last", () => {
  assert.deepEqual(queryAccessKeys(accessKeys).items.map((key) => key.id), [3, 2, 1]);
  assert.deepEqual(
    queryAccessKeys(accessKeys, { sort: "customer" }).items.map((key) => key.id),
    [2, 3, 1],
  );
  assert.deepEqual(
    queryAccessKeys(accessKeys, { sort: "usage-desc" }).items.map((key) => key.id),
    [2, 1, 3],
  );
});

test("queryAccessKeys paginates ten rows and clamps an out-of-range page", () => {
  const rows = Array.from({ length: 12 }, (_, index) => ({
    ...accessKeys[index % accessKeys.length],
    id: index + 1,
  }));
  const secondPage = queryAccessKeys(rows, { page: 2 });
  const clampedPage = queryAccessKeys(rows, { page: 3 });

  assert.equal(ACCESS_KEY_PAGE_SIZE, 10);
  assert.equal(secondPage.totalItems, 12);
  assert.deepEqual(secondPage.items.map((key) => key.id), [2, 1]);
  assert.equal(clampedPage.page, 2);
  assert.deepEqual(clampedPage.items.map((key) => key.id), [2, 1]);
});
