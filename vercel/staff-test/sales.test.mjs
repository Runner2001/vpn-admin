import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createCustomer, issueSale, voidSale } from "../lib/staff/sales.js";
import { settle, deleteUser, updateUser } from "../lib/staff/users.js";
import { PERMISSIONS } from "../lib/staff/policy.js";

// Minimal transaction fake for exercising the workflow without Firebase or Outline.
function fakeDb(seed) {
  const records = new Map(Object.entries(seed));
  const doc = path => ({
    path, id: path.split("/").at(-1),
    async get() { return snapshot(this); },
    async update(data) {
      if (!records.has(path)) throw Error("Missing document");
      records.set(path, { ...records.get(path), ...data });
    },
  });
  const collection = name => ({
    name,
    doc: (id = randomUUID()) => doc(`${name}/${id}`),
    where: (field, op, value) => ({ name, field, op, value, limit() { return this; } }),
  });
  const snapshot = ref => {
    const data = records.get(ref.path);
    return { ref, id: ref.id, exists: data !== undefined, data: () => structuredClone(data) };
  };
  return {
    records, doc, collection,
    async runTransaction(fn) {
      const writes = [];
      const tx = {
        async get(ref) {
          if (ref.path) return snapshot(ref);
          const docs = [...records.keys()].filter(k => k.startsWith(ref.name + "/") && k.split("/").length === 2)
            .map(k => snapshot(doc(k))).filter(d => !ref.field || d.data()[ref.field] === ref.value);
          return { docs, empty: docs.length === 0 };
        },
        set: (ref, data, opts) => writes.push(() => records.set(ref.path, opts?.merge ? { ...records.get(ref.path), ...data } : data)),
        create: (ref, data) => writes.push(() => {
          if (records.has(ref.path)) throw Error("Already exists");
          records.set(ref.path, data);
        }),
        update: (ref, data) => writes.push(() => {
          if (!records.has(ref.path)) throw Error("Missing document");
          records.set(ref.path, { ...records.get(ref.path), ...data });
        }),
        delete: ref => writes.push(() => records.delete(ref.path)),
      };
      const result = await fn(tx);
      writes.forEach(write => write());
      return result;
    },
  };
}
const actor = { uid: "staff-a", role: "staff", permissions: PERMISSIONS };
function setup() {
  const db = fakeDb({
    "staffUsers/staff-a": { role: "staff", enabled: true, permissions: PERMISSIONS },
    "meta/counters": {},
    "plans/1": { name: "Basic", price: 5000, duration: 30, dataLimit: 10 },
    "servers/1": { active: true, apiUrl: "https://example.invalid/secret" },
  });
  const services = () => ({ db });
  const calls = [];
  const request = async (_url, method, path) => {
    calls.push([method, path]);
    if (method === "POST") return { id: "key-1", accessUrl: "ss://test" };
    if (path === "/metrics/transfer") return { bytesTransferredByUserId: { "key-1": 42 } };
    return null;
  };
  return { db, services, calls, request };
}
const sale = { customerId: 1, planId: 1, renewal: false, method: "Cash", reference: "receipt-1",
  collected: true, requestId: "12345678-1234-1234-1234-123456789012" };

test("new sale provisions once, records collection, and replays safely", async () => {
  const env = setup();
  const created = await createCustomer(actor, { name: "Customer", phone: "091234" }, env.services);
  assert.equal(created.customerId, 1);
  const result = await issueSale(actor, sale, env);
  assert.equal(result.accessUrl, "ss://test");
  assert.equal(env.db.records.get("customers/1").createdByUid, actor.uid);
  assert.equal(env.db.records.get("staffBalances/staff-a").collected, 5000);
  assert.equal(env.db.records.get("payments/1").status, "verified");
  const count = env.calls.length;
  assert.equal((await issueSale(actor, sale, env)).accessUrl, "ss://test");
  assert.equal(env.calls.length, count);
  assert.equal(env.db.records.get("staffBalances/staff-a").collected, 5000);
});

test("renewal uses existing key and rejects duplicate payment references", async () => {
  const env = setup();
  await createCustomer(actor, { name: "Customer", phone: "091234" }, env.services);
  await issueSale(actor, sale, env);
  const renewal = { ...sale, renewal: true, requestId: randomUUID() };
  await assert.rejects(issueSale(actor, renewal, env), { status: 409 });
  await issueSale(actor, { ...renewal, reference: "receipt-2" }, env);
  assert.equal(env.db.records.get("staffBalances/staff-a").collected, 10000);
  assert.equal(env.calls.filter(([method]) => method === "POST").length, 1);
  assert.equal(env.db.records.get("accessKeys/1").usageBaselineBytes, 42);
});

test("foreign customers and revoked permissions are rejected before provisioning", async () => {
  const env = setup();
  await createCustomer(actor, { name: "Customer", phone: "091234" }, env.services);
  env.db.records.get("customers/1").createdByUid = "staff-b";
  await assert.rejects(issueSale(actor, sale, env), { status: 404 });
  env.db.records.get("customers/1").createdByUid = actor.uid;
  env.db.records.get("staffUsers/staff-a").permissions = [];
  await assert.rejects(issueSale(actor, sale, env), { status: 403 });
  assert.equal(env.calls.length, 0);
});

test("ambiguous provider failure keeps collection and locks the customer for review", async () => {
  const env = setup();
  await createCustomer(actor, { name: "Customer", phone: "091234" }, env.services);
  await assert.rejects(issueSale(actor, sale, { ...env, request: async () => { throw Error("timeout"); } }), { status: 503 });
  assert.equal(env.db.records.get("staffBalances/staff-a").collected, 5000);
  assert.equal(env.db.records.get("customers/1").staffProvisionLock, sale.requestId);
  assert.equal(env.db.records.get(`staffSales/${sale.requestId}`).status, "needs_review");
  await assert.rejects(issueSale(actor, { ...sale, requestId: randomUUID() }, env), { status: 409 });
});

test("owner settlements and failed-sale reconciliation preserve balances", async () => {
  const env = setup();
  const owner = { uid: "owner", role: "owner", permissions: [] };
  await createCustomer(actor, { name: "Customer", phone: "091234" }, env.services);
  await assert.rejects(issueSale(actor, sale, { ...env, request: async () => { throw Error("timeout"); } }));
  await assert.rejects(settle(actor, { uid: actor.uid, amount: 100, reference: "s1" }, env.services), { status: 403 });
  await settle(owner, { uid: actor.uid, amount: 1000, reference: "s1" }, env.services);
  await assert.rejects(settle(owner, { uid: actor.uid, amount: 1000, reference: "s1" }, env.services), { status: 409 });
  await assert.rejects(settle(owner, { uid: actor.uid, amount: 5000, reference: "s2" }, env.services), { status: 409 });
  env.db.records.get(`staffSales/${sale.requestId}`).createdAt = new Date(Date.now() - 600000).toISOString();
  await assert.rejects(voidSale(owner, { saleId: sale.requestId, reconciled: true, note: "refund" }, env.services), { status: 409 });
  await settle(owner, { uid: actor.uid, amount: 4000, reference: "s3" }, env.services);
  await assert.rejects(voidSale(owner, { saleId: sale.requestId, reconciled: true, note: "refund" }, env.services), { status: 409 });
  assert.equal(env.db.records.get("staffBalances/staff-a").settled, 5000);
});

test("owner can void an unfulfilled collection after reconciliation", async () => {
  const env = setup();
  const owner = { uid: "owner", role: "owner", permissions: [] };
  await createCustomer(actor, { name: "Customer", phone: "091234" }, env.services);
  await assert.rejects(issueSale(actor, sale, { ...env, request: async () => { throw Error("timeout"); } }));
  const record = env.db.records.get(`staffSales/${sale.requestId}`);
  record.createdAt = new Date(Date.now() - 600000).toISOString();
  await assert.rejects(voidSale(actor, { saleId: sale.requestId, reconciled: true, note: "refund" }, env.services), { status: 403 });
  await voidSale(owner, { saleId: sale.requestId, reconciled: true, note: "refund" }, env.services);
  assert.equal(env.db.records.get("staffBalances/staff-a").collected, 0);
  assert.equal(env.db.records.get("customers/1").staffProvisionLock, null);
  assert.equal(record.status, "needs_review");
  assert.equal(env.db.records.get(`staffSales/${sale.requestId}`).status, "voided");
});

test("deleting a staff login preserves customer, key, sale and settlement records", async () => {
  const env = setup();
  const owner = { uid: "owner", role: "owner", permissions: [] };
  await createCustomer(actor, { name: "Customer", phone: "091234" }, env.services);
  await issueSale(actor, sale, env);
  const before = new Map([...env.db.records].filter(([path]) =>
    /^(customers|accessKeys|payments|subscriptions|staffSales|staffBalances)\//.test(path))
    .map(([path, value]) => [path, structuredClone(value)]));
  let deletedUid;
  const services = () => ({ db: env.db, auth: { deleteUser: async uid => { deletedUid = uid; } } });
  await assert.rejects(deleteUser(actor, { uid: actor.uid }, services), { status: 403 });
  await deleteUser(owner, { uid: actor.uid }, services);
  assert.equal(deletedUid, actor.uid);
  assert.equal(env.db.records.get("staffUsers/staff-a").enabled, false);
  assert.ok(env.db.records.get("staffUsers/staff-a").deletedAt);
  for (const [path, value] of before) assert.deepEqual(env.db.records.get(path), value);
  await assert.rejects(updateUser(owner, { uid: actor.uid, enabled: true, permissions: PERMISSIONS }, services), { status: 404 });
});

test("failed Auth deletion leaves access disabled and can be retried", async () => {
  const env = setup(), owner = { uid: "owner", role: "owner", permissions: [] };
  const failing = () => ({ db: env.db, auth: { deleteUser: async () => { throw Error("unavailable"); } } });
  await assert.rejects(deleteUser(owner, { uid: actor.uid }, failing), { status: 503 });
  assert.equal(env.db.records.get("staffUsers/staff-a").enabled, false);
  assert.equal(env.db.records.get("staffUsers/staff-a").deletionPending, true);
  const retry = () => ({ db: env.db, auth: { deleteUser: async () => {
    throw Object.assign(Error("missing"), { code: "auth/user-not-found" });
  } } });
  await deleteUser(owner, { uid: actor.uid }, retry);
  assert.ok(env.db.records.get("staffUsers/staff-a").deletedAt);
});
