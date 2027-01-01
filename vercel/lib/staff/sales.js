import { createHash, randomBytes } from "node:crypto";
import { staffServices, nextIds, audit, auditRef } from "./firebase.js";
import { outlineRequest } from "./outlineTransport.js";
import { StaffError, requirePermission, requireOwnership, validateSalePermissions, textField, positiveInteger } from "./policy.js";

const DAY = 86400000;
const GB = 1024 ** 3;
const METHODS = ["Cash", "Bank Transfer", "KBZPay", "WavePay"];
const now = () => new Date().toISOString();

export async function workspace(actor) {
  if (actor.role !== "staff") throw new StaffError(403, "Staff access required.");
  const { db } = staffServices();
  const result = { customers: [], plans: [], sales: [], settlements: [], balance: { collected: 0, settled: 0 } };
  if (actor.permissions.includes("viewOwnCustomers")) {
    const snap = await db.collection("customers").where("createdByUid", "==", actor.uid).get();
    result.customers = snap.docs.filter(d => d.data().createdByRole === "staff").map(d => {
      const c = d.data();
      return { id: Number(d.id), name: c.fullName, phone: c.phoneNumber, status: c.status,
        expiresAt: c.staffExpiresAt || null, locked: Boolean(c.staffProvisionLock),
        lastSaleId: actor.permissions.includes("issueKeys") ? c.lastStaffSaleId || null : null };
    });
  }
  if (actor.permissions.includes("createCustomers") || actor.permissions.includes("renewOwnCustomers")) {
    const snap = await db.collection("plans").get();
    result.plans = snap.docs.map(d => {
      const p = d.data();
      return { id: Number(d.id), name: p.name, price: p.price, duration: p.duration, dataLimit: p.dataLimit };
    });
  }
  if (actor.permissions.includes("viewOwnSales")) {
    const snap = await db.collection("staffSales").where("staffUid", "==", actor.uid).get();
    result.sales = snap.docs.map(d => {
      const s = d.data();
      return { id: d.id, customerId: s.customerId, planName: s.planName, amount: s.amount,
        status: s.status, at: s.createdAt, reference: s.reference };
    });
  }
  if (actor.permissions.includes("viewOwnSettlements")) {
    const [b, s] = await Promise.all([
      db.collection("staffBalances").doc(actor.uid).get(),
      db.collection("staffSettlements").where("staffUid", "==", actor.uid).get(),
    ]);
    result.balance = b.data() || result.balance;
    result.settlements = s.docs.map(d => ({ id: d.id, amount: d.data().amount,
      reference: d.data().reference, at: d.data().at }));
  }
  return result;
}

export async function createCustomer(actor, input, services = staffServices) {
  requirePermission(actor, "createCustomers");
  requirePermission(actor, "viewOwnCustomers");
  const name = textField(input.name, "customer name");
  const phone = textField(input.phone, "phone number", 40);
  const { db } = services();
  return db.runTransaction(async tx => {
    const counter = db.doc("meta/counters");
    const [counts, duplicate, user] = await Promise.all([
      tx.get(counter), tx.get(db.collection("customers").where("phoneNumber", "==", phone).limit(1)),
      tx.get(db.doc(`staffUsers/${actor.uid}`)),
    ]);
    if (!user.exists || !user.data().enabled || user.data().role !== "staff") throw new StaffError(403, "Permission denied.");
    requirePermission({ ...actor, permissions: user.data().permissions || [] }, "createCustomers");
    requirePermission({ ...actor, permissions: user.data().permissions || [] }, "viewOwnCustomers");
    if (!duplicate.empty) throw new StaffError(409, "This phone number is already registered. Contact an owner.");
    const { result, updates } = nextIds(counts.data() || {}, ["customers"]);
    tx.set(counter, updates, { merge: true });
    tx.create(db.doc(`customers/${result.customers}`), {
      fullName: name, phoneNumber: phone, status: "Inactive", createdAt: now(),
      createdByUid: actor.uid, createdByRole: "staff",
    });
    audit(tx, auditRef(db), actor, "staff_create_customer", "customer", result.customers, "Staff onboarding");
    return { customerId: result.customers };
  });
}

// Claim a durable operation before calling Outline. A failed or ambiguous external
// operation stays locked for owner reconciliation to prevent duplicate keys/charges.
export async function issueSale(actor, input, { services = staffServices, request = outlineRequest, verifiedServer = null } = {}) {
  const renewal = input.renewal === true;
  validateSalePermissions(actor, renewal);
  const customerId = positiveInteger(input.customerId, "customer ID");
  const planId = positiveInteger(input.planId, "plan ID");
  const reference = textField(input.reference, "payment reference", 120);
  const method = textField(input.method, "payment method", 40);
  if (!METHODS.includes(method) || input.collected !== true) throw new StaffError(400, "Confirm payment collection.");
  const requestId = textField(input.requestId, "request ID", 80);
  if (!/^[a-zA-Z0-9-]{16,80}$/.test(requestId)) throw new StaffError(400, "Invalid request ID.");
  const { db } = services();
  const saleRef = db.collection("staffSales").doc(requestId);
  const customerRef = db.doc(`customers/${customerId}`);
  const referenceId = createHash("sha256").update(JSON.stringify([actor.uid, method, reference.toLowerCase()])).digest("hex");
  const referenceRef = db.doc(`staffPaymentReferences/${referenceId}`);
  const claim = await db.runTransaction(async tx => {
    const [sale, customer, plan, counts, balance, user] = await Promise.all([
      tx.get(saleRef), tx.get(customerRef), tx.get(db.doc(`plans/${planId}`)), tx.get(db.doc("meta/counters")), tx.get(db.doc(`staffBalances/${actor.uid}`)),
      tx.get(db.doc(`staffUsers/${actor.uid}`)),
    ]);
    if (!user.exists || !user.data().enabled || user.data().role !== "staff") throw new StaffError(403, "Permission denied.");
    validateSalePermissions({ ...actor, permissions: user.data().permissions || [] }, renewal);
    requireOwnership(actor, customer.data());
    if (sale.exists) {
      const s = sale.data();
      if (s.staffUid !== actor.uid || s.customerId !== customerId || s.planId !== planId || s.renewal !== renewal || s.reference !== reference || s.method !== method) {
        throw new StaffError(409, "Request ID already used.");
      }
      if (s.status === "completed") return { completed: true, keyId: s.keyId, expiresAt: s.expiresAt };
      throw new StaffError(409, "This sale requires owner review. Do not submit it again.");
    }
    const refSnapshot = await tx.get(referenceRef);
    if (refSnapshot.exists) throw new StaffError(409, "This payment reference was already recorded.");
    const c = customer.data(), p = plan.data();
    if (c.staffProvisionLock) throw new StaffError(409, "Customer has a pending operation. Contact an owner.");
    if (!p || !Number.isSafeInteger(p.price) || p.price <= 0 || !Number.isSafeInteger(p.duration) || p.duration <= 0 ||
      !Number.isSafeInteger(p.dataLimit || 0) || (p.dataLimit || 0) < 0) throw new StaffError(400, "Plan is unavailable.");
    const subs = await tx.get(db.collection("subscriptions").where("customerId", "==", customerId));
    const keys = await tx.get(db.collection("accessKeys").where("customerId", "==", customerId));
    const sub = subs.docs.sort((a,b) => Number(b.id) - Number(a.id))[0];
    const key = keys.docs.filter(d => !d.data().revokedAt).sort((a,b) => Number(b.id) - Number(a.id))[0];
    if (!renewal && (sub || key)) throw new StaffError(409, "Customer already has a subscription. Use renewal.");
    if (renewal && (!sub || !key || key.data().subscriptionId !== Number(sub.id))) {
      throw new StaffError(409, "An existing matching active key is required for renewal.");
    }
    if (!Number.isSafeInteger((p.dataLimit || 0) * GB) || !Number.isFinite(new Date(Date.now() + p.duration * DAY).getTime())) {
      throw new StaffError(400, "Plan limits are invalid.");
    }
    const servers = await tx.get(db.collection("servers"));
    const server = key ? servers.docs.find(d => Number(d.id) === key.data().serverId) :
      servers.docs.filter(d => d.data().active !== false && !d.data().simulated && d.data().apiUrl)
        .sort((a,b) => Number(a.id) - Number(b.id))[0];
    if (!server || server.data().active === false || !server.data().apiUrl) throw new StaffError(409, "No active server is available.");
    // Check the actual TLS connection before recording a collection or claiming a key.
    // The transaction is repeated afterwards to recheck permissions and server selection.
    if (request === outlineRequest && !verifiedServer) {
      return { preflight: true, serverId: Number(server.id), serverUrl: server.data().apiUrl };
    }
    if (verifiedServer && (verifiedServer.id !== Number(server.id) || verifiedServer.url !== server.data().apiUrl)) {
      throw new StaffError(409, "Server configuration changed. Try again.");
    }
    const { result, updates } = nextIds(counts.data() || {}, renewal ? ["payments"] : ["subscriptions", "payments", "accessKeys"]);
    const ids = renewal ? { ...result, subscriptions: Number(sub.id), accessKeys: Number(key.id) } : result;
    const b = balance.data() || { collected: 0, settled: 0 };
    if (!Number.isSafeInteger(b.collected + p.price)) throw new StaffError(500, "Invalid balance.");
    tx.set(db.doc(`staffBalances/${actor.uid}`), { collected: b.collected + p.price, settled: b.settled });
    audit(tx, auditRef(db), actor, "staff_collect_payment", "customer", customerId, `Sale ${requestId}`);
    tx.set(db.doc("meta/counters"), updates, { merge: true });
    tx.update(customerRef, { staffProvisionLock: requestId });
    tx.create(referenceRef, { saleId: requestId, staffUid: actor.uid });
    tx.create(saleRef, { referenceId, staffUid: actor.uid, customerId, planId, planName: p.name, amount: p.price, renewal,
      reference, method, status: "processing", createdAt: now(), keyId: ids.accessKeys, ids });
    return { ids, plan: p, customer: c, serverId: Number(server.id), serverUrl: server.data().apiUrl,
      existingKey: key?.data() || null, subscription: sub?.data() || null };
  });
  if (claim.preflight) {
    try {
      await request(claim.serverUrl, "GET", "/server", undefined, claim.serverId);
    } catch {
      throw new StaffError(503, "Cannot connect securely to the Outline server. Check its certificate pin and availability.");
    }
    return issueSale(actor, input, { services, request, verifiedServer: { id: claim.serverId, url: claim.serverUrl } });
  }
  if (claim.completed) {
    const key = await db.doc(`accessKeys/${claim.keyId}`).get();
    if (!key.exists || key.data().revokedAt || key.data().customerId !== customerId) throw new StaffError(409, "Key is unavailable. Contact an owner.");
    return { accessUrl: key.data().accessUrl, expiresAt: claim.expiresAt };
  }

  const call = (method, path, body) => request(claim.serverUrl, method, path, body, claim.serverId);
  let outlineKeyId = claim.existingKey?.outlineKeyId;
  try {
    let accessUrl, used = 0;
    const limit = (claim.plan.dataLimit || 0) * GB;
    if (renewal) {
      const metrics = await call("GET", "/metrics/transfer");
      used = Number(metrics?.bytesTransferredByUserId?.[String(outlineKeyId)] || 0);
      if (limit) await call("PUT", `/access-keys/${encodeURIComponent(outlineKeyId)}/data-limit`, { limit: { bytes: used + limit } });
      else await call("DELETE", `/access-keys/${encodeURIComponent(outlineKeyId)}/data-limit`);
      accessUrl = claim.existingKey.accessUrl;
    } else {
      const key = await call("POST", "/access-keys");
      if (key?.id == null || !key?.accessUrl) throw new Error("Invalid Outline response");
      outlineKeyId = String(key.id);
      await saleRef.update({ outlineKeyId });
      accessUrl = key.accessUrl;
      await call("PUT", `/access-keys/${encodeURIComponent(outlineKeyId)}/name`, { name: `${claim.customer.fullName} #${customerId}`.slice(0,120) });
      if (limit) await call("PUT", `/access-keys/${encodeURIComponent(outlineKeyId)}/data-limit`, { limit: { bytes: limit } });
    }
    const timestamp = now();
    const base = renewal ? Math.max(Date.now(), Date.parse(claim.subscription?.expiryDate || "") || 0) : Date.now();
    const expiresAt = new Date(base + claim.plan.duration * DAY).toISOString();
    const publicToken = claim.existingKey?.publicToken || randomBytes(24).toString("hex");
    const { ids } = claim;
    await db.runTransaction(async tx => {
      const customer = await tx.get(customerRef);
      if (customer.data()?.staffProvisionLock !== requestId) throw new Error("Provision lock changed");
      if (renewal) {
        tx.update(db.doc(`accessKeys/${ids.accessKeys}`), { usageBaselineBytes: used, publicToken });
        tx.update(db.doc(`subscriptions/${ids.subscriptions}`), { planId, expiryDate: expiresAt, status: "active" });
      } else {
        tx.create(db.doc(`accessKeys/${ids.accessKeys}`), { subscriptionId: ids.subscriptions, customerId,
          serverId: claim.serverId, outlineKeyId, keyName: `${claim.customer.fullName} #${customerId}`.slice(0,120),
          accessUrl, usageBaselineBytes: 0, publicToken, revokedAt: null, createdAt: timestamp });
        tx.create(db.doc(`subscriptions/${ids.subscriptions}`), { customerId, planId, serverId: claim.serverId,
          startDate: timestamp, expiryDate: expiresAt, status: "active", createdAt: timestamp });
      }
      tx.create(db.doc(`payments/${ids.payments}`), { customerId, subscriptionId: ids.subscriptions,
        planId, type: renewal ? "Renewal" : "New", amount: claim.plan.price, method, status: "verified",
        createdAt: timestamp, confirmedAt: timestamp, collectedByUid: actor.uid, reference });
      tx.update(customerRef, { status: "Active", staffExpiresAt: expiresAt, staffProvisionLock: null, lastStaffSaleId: requestId });
      tx.update(saleRef, { status: "completed", keyId: ids.accessKeys, expiresAt, completedAt: timestamp });
      audit(tx, auditRef(db), actor, renewal ? "staff_renew" : "staff_issue_key", "customer", customerId, `Sale ${requestId}`);
    });
    return { accessUrl, expiresAt };
  } catch {
    await db.runTransaction(async tx => {
      const snap = await tx.get(saleRef);
      if (snap.data()?.status === "processing") tx.update(saleRef, {
        status: "needs_review", ...(outlineKeyId ? { outlineKeyId: String(outlineKeyId) } : {}),
      });
    }).catch(() => {});
    throw new StaffError(503, "Provisioning needs owner review. Do not retry or create another sale.");
  }
}

export async function recoverKey(actor, input) {
  requirePermission(actor, "issueKeys");
  requirePermission(actor, "viewOwnCustomers");
  const id = textField(input.saleId, "sale ID", 80);
  if (!/^[a-zA-Z0-9-]{16,80}$/.test(id)) throw new StaffError(400, "Invalid sale ID.");
  const { db } = staffServices();
  const sale = await db.collection("staffSales").doc(id).get();
  const s = sale.data();
  if (!s || s.staffUid !== actor.uid || s.status !== "completed") throw new StaffError(404, "Sale not found.");
  const customer = await db.doc(`customers/${s.customerId}`).get();
  requireOwnership(actor, customer.data());
  const key = await db.doc(`accessKeys/${s.keyId}`).get();
  if (!key.exists || key.data().revokedAt) throw new StaffError(409, "Key is unavailable.");
  const batch = db.batch();
  audit(batch, auditRef(db), actor, "staff_view_key", "customer", s.customerId, `Sale ${id}`);
  await batch.commit();
  return { accessUrl: key.data().accessUrl };
}

// Owners may void a failed sale only after verifying that no key remains and
// the collection was refunded or recorded elsewhere. Completed sales are immutable.
export async function voidSale(actor, input, services = staffServices) {
  if (actor.role !== "owner") throw new StaffError(403, "Owner access required.");
  const id = textField(input.saleId, "sale ID", 80);
  if (!/^[a-zA-Z0-9-]{16,80}$/.test(id) || input.reconciled !== true) {
    throw new StaffError(400, "Confirm reconciliation first.");
  }
  const note = textField(input.note, "reconciliation reference", 120);
  const { db } = services();
  await db.runTransaction(async tx => {
    const ref = db.doc(`staffSales/${id}`);
    const sale = await tx.get(ref);
    const s = sale.data();
    if (!s || !["processing", "needs_review"].includes(s.status)) throw new StaffError(409, "Sale is not awaiting review.");
    if (Date.now() - Date.parse(s.createdAt) < 300000) throw new StaffError(409, "Wait five minutes before reconciliation.");
    const [customer, balance] = await Promise.all([
      tx.get(db.doc(`customers/${s.customerId}`)), tx.get(db.doc(`staffBalances/${s.staffUid}`)),
    ]);
    const b = balance.data();
    if (!b || b.collected - s.amount < b.settled || customer.data()?.staffProvisionLock !== id) {
      throw new StaffError(409, "Balance or customer requires manual review.");
    }
    if (s.referenceId) tx.delete(db.doc(`staffPaymentReferences/${s.referenceId}`));
    tx.update(ref, { status: "voided", reconciledBy: actor.uid, reconciliationNote: note, reconciledAt: now() });
    tx.update(customer.ref, { staffProvisionLock: null });
    tx.update(balance.ref, { collected: b.collected - s.amount });
    audit(tx, auditRef(db), actor, "staff_void_sale", "customer", s.customerId, `Reconciled sale ${id}`);
  });
  return { ok: true };
}
