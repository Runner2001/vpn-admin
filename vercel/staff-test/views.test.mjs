import test from "node:test";
import assert from "node:assert/strict";
import { staffView, updateStaffCustomer, updateStaffPayment, updateStaffKey, paymentReferenceId } from "../lib/staff/views.js";
import { PERMISSIONS } from "../lib/staff/policy.js";

function fixture() {
  const data = new Map(Object.entries({
    "staffUsers/a": { enabled: true, role: "staff", permissions: PERMISSIONS },
    "customers/1": { fullName: "Own", phoneNumber: "111", createdByUid: "a", createdByRole: "staff", status: "Active" },
    "customers/2": { fullName: "Other", phoneNumber: "222", createdByUid: "b", createdByRole: "staff", status: "Active" },
    "subscriptions/1": { customerId: 1, planId: 1, status: "active", expiryDate: "2030-01-01" },
    "accessKeys/1": { customerId: 1, subscriptionId: 1, serverId: 1, outlineKeyId: "k", accessUrl: "ss://own" },
    "accessKeys/2": { customerId: 2, subscriptionId: 2, serverId: 1, outlineKeyId: "other", accessUrl: "ss://other" },
    "servers/1": { name: "Server", apiUrl: "https://example.invalid/secret" },
    "plans/1": { name: "Basic", dataLimit: 10 },
    "payments/1": { customerId: 1, collectedByUid: "a", amount: 100, method: "Cash" },
    "staffSales/abcdefghijklmnop": { staffUid: "a", customerId: 1, status: "completed", ids: { payments: 1 }, planId: 1, reference: "old" },
    "staffSales/qrstuvwxyzabcdef": { staffUid: "b", customerId: 2, status: "completed", ids: { payments: 2 } },
  }));
  const doc = path => ({ path, id: path.split("/").at(-1), get: async () => snap(path) });
  const snap = path => ({ id: path.split("/").at(-1), ref: doc(path), exists: data.has(path), data: () => structuredClone(data.get(path)) });
  const query = (name, field, value) => ({ name, field, value, get: async () => ({
    docs: [...data.keys()].filter(k => k.startsWith(name + "/") && (!field || data.get(k)[field] === value)).map(snap),
  }) });
  const collection = name => ({ ...query(name), where: (field, _op, value) => query(name, field, value), doc: id => doc(name + "/" + (id || "audit")) });
  const db = { doc, collection, getAll: async (...refs) => refs.map(r => snap(r.path)),
    runTransaction: async fn => {
      const writes = [];
      const tx = { get: async ref => ref.path ? snap(ref.path) : ref.get(),
        update: (ref, patch) => writes.push(() => data.set(ref.path, { ...data.get(ref.path), ...patch })),
        set: (ref, value) => writes.push(() => data.set(ref.path, value)),
        delete: ref => writes.push(() => data.delete(ref.path)) };
      const result = await fn(tx); writes.forEach(f => f()); return result;
    } };
  return { data, services: () => ({ db }) };
}
const actor = { uid: "a", role: "staff", permissions: PERMISSIONS };

test("shared views project only owned records and omit server credentials", async () => {
  const f = fixture(), view = await staffView(actor, f.services);
  assert.deepEqual(view.customers.map(c => c.customer_id), [1]);
  assert.deepEqual(view.keys.map(k => k.id), [1]);
  assert.deepEqual(view.payments.map(p => p.id), [1]);
  assert.equal(JSON.stringify(view).includes("secret"), false);
  assert.equal(JSON.stringify(view).includes("ss://other"), false);
  await assert.rejects(staffView({ role: "owner" }, f.services), { status: 403 });
});

test("customer and key edits reject another employee's records", async () => {
  const f = fixture();
  await assert.rejects(updateStaffCustomer(actor, { id: 2, name: "X", phone: "333" }, f.services), { status: 404 });
  let called = false;
  await assert.rejects(updateStaffKey(actor, { id: 2, keyName: "X", dataLimitGB: 10 }, f.services, async () => { called = true; }), { status: 404 });
  assert.equal(called, false);
  await updateStaffCustomer(actor, { id: 1, name: "Updated", phone: "333" }, f.services);
  assert.equal(f.data.get("customers/1").fullName, "Updated");
  f.data.get("staffUsers/a").permissions = [];
  await assert.rejects(updateStaffCustomer(actor, { id: 1, name: "X", phone: "333" }, f.services), { status: 403 });
});

test("payment correction preserves amount and updates reference reservation", async () => {
  const f = fixture();
  await assert.rejects(updateStaffPayment(actor, { saleId: "qrstuvwxyzabcdef", method: "Cash", reference: "new" }, f.services), { status: 404 });
  await updateStaffPayment(actor, { saleId: "abcdefghijklmnop", method: "WavePay", reference: "new", amount: 1 }, f.services);
  assert.equal(f.data.get("payments/1").amount, 100);
  assert.equal(f.data.get("payments/1").method, "WavePay");
  assert.equal(f.data.get("staffPaymentReferences/" + paymentReferenceId("a", "WavePay", "new")).saleId, "abcdefghijklmnop");
});
