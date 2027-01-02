import test from "node:test";
import assert from "node:assert/strict";
import {
  PAYMENT_PAGE_SIZE,
  queryPayments,
} from "../src/domain/payments/tableRules.ts";

const payments = [
  { id: 1, customer: "Aung", plan: "Basic", type: "New", amount: 4000, method: "Cash", date: "2026-01-03", status: "Pending", rawStatus: "pending" },
  { id: 3, customer: "Mya", plan: "Pro", type: "Renewal", amount: 3000, method: "KBZPay", date: "2026-01-01", status: "Confirmed", rawStatus: "verified" },
  { id: 2, customer: "Thant", plan: "Basic", type: "Renewal", amount: 2000, method: "Cash", date: "2026-01-02", status: "Pending", rawStatus: "pending" },
];

test("queryPayments searches payment fields and intersects dynamic filters", () => {
  assert.deepEqual(
    queryPayments(payments, {
      search: "mya",
      filters: { status: "Confirmed", method: "KBZPay", type: "Renewal" },
    }).items.map((payment) => payment.id),
    [3],
  );
  assert.deepEqual(queryPayments(payments, { search: "rawStatus" }).items, []);
  assert.deepEqual(queryPayments(payments, { search: "basic" }).items.map((payment) => payment.id), [2, 1]);
});

test("queryPayments sorts by ID by default and supports date and amount ordering", () => {
  assert.deepEqual(queryPayments(payments).items.map((payment) => payment.id), [3, 2, 1]);
  assert.deepEqual(
    queryPayments(payments, { sort: "date-desc" }).items.map((payment) => payment.id),
    [1, 2, 3],
  );
  assert.deepEqual(
    queryPayments(payments, { sort: "amount-desc" }).items.map((payment) => payment.id),
    [1, 3, 2],
  );
});

test("queryPayments paginates ten rows and clamps pages after filtering", () => {
  const rows = Array.from({ length: 12 }, (_, index) => ({
    ...payments[index % payments.length],
    id: index + 1,
  }));
  const secondPage = queryPayments(rows, { page: 2 });
  const clampedPage = queryPayments(rows, { page: 3 });

  assert.equal(PAYMENT_PAGE_SIZE, 10);
  assert.equal(secondPage.totalItems, 12);
  assert.deepEqual(secondPage.items.map((payment) => payment.id), [2, 1]);
  assert.deepEqual(clampedPage.items.map((payment) => payment.id), [2, 1]);
  assert.equal(clampedPage.page, 2);
});
