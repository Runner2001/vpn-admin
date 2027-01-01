import { createHash } from "node:crypto";
import { staffServices, audit, auditRef } from "./firebase.js";
import { requirePermission, requireOwnership, StaffError, positiveInteger, textField } from "./policy.js";
import { outlineRequest } from "./outlineTransport.js";

const METHODS = ["Cash", "Bank Transfer", "KBZPay", "WavePay"];
const date = value => typeof value === "string" ? value.slice(0, 10) : "";
const idOf = value => positiveInteger(Number(value), "ID");
const has = (actor, p) => actor.role === "staff" && actor.permissions.includes(p);

export function paymentReferenceId(uid, method, reference) {
  return createHash("sha256").update(JSON.stringify([uid, method, reference.toLowerCase()])).digest("hex");
}

// Only project records belonging to the authenticated staff member. No server
// credentials or owner-wide totals are included in the response.
export async function staffView(actor, services = staffServices, includeUsage = false) {
  if (actor.role !== "staff") throw new StaffError(403, "Staff access required.");
  const { db } = services();
  const result = { customers: [], payments: [], keys: [], subscriptions: [] };
  const [customers, sales] = await Promise.all([
    has(actor, "viewOwnCustomers") ? db.collection("customers").where("createdByUid", "==", actor.uid).get() : null,
    has(actor, "viewOwnSales") || has(actor, "collectPayments") ? db.collection("staffSales").where("staffUid", "==", actor.uid).get() : null,
  ]);
  const owned = (customers?.docs || []).filter(d => d.data().createdByRole === "staff");
  const byId = new Map(owned.map(d => [Number(d.id), d.data()]));
  const completed = (sales?.docs || []).filter(d => d.data().status === "completed");
  const saleByCustomer = new Map(completed.map(d => [d.data().customerId, { id: d.id, ...d.data() }]));
  const subs = [], keys = [];
  await Promise.all(owned.map(async d => {
    const customerId = Number(d.id);
    const c = d.data();
    const [ss, kk] = await Promise.all([
      db.collection("subscriptions").where("customerId", "==", customerId).get(),
      has(actor, "issueKeys") ? db.collection("accessKeys").where("customerId", "==", customerId).get() : null,
    ]);
    subs.push(...ss.docs.map(x => ({ id: Number(x.id), ...x.data(), customerId })));
    if (kk) keys.push(...kk.docs.map(x => ({ id: Number(x.id), ...x.data(), customerId })));
    result.customers.push({ customer_id: customerId, full_name: c.fullName, phone_number: c.phoneNumber,
      status: c.status, created_at: date(c.createdAt), expires_at: date(c.staffExpiresAt) || null, locked: Boolean(c.staffProvisionLock),
      lastSaleId: saleByCustomer.get(customerId)?.id || c.lastStaffSaleId || null });
  }));
  const needPlans = subs.length || completed.length;
  const plans = needPlans ? await db.collection("plans").get() : null;
  const planMap = new Map((plans?.docs || []).map(d => [Number(d.id), d.data()]));
  const subMap = new Map(subs.map(s => [s.id, s]));
  const serverIds = [...new Set(keys.map(k => k.serverId).filter(Number.isSafeInteger))];
  const serverDocs = serverIds.length ? await db.getAll(...serverIds.map(id => db.doc(`servers/${id}`))) : [];
  const servers = new Map(serverDocs.filter(d => d.exists).map(d => [Number(d.id), d.data()]));
  const metrics = new Map();
  if (includeUsage) {
    await Promise.all(serverIds.map(async id => {
      const url = servers.get(id)?.apiUrl;
      if (!url) return;
      try {
        const [transfer, listing] = await Promise.all([
          outlineRequest(url, "GET", "/metrics/transfer", undefined, id),
          outlineRequest(url, "GET", "/access-keys", undefined, id),
        ]);
        metrics.set(id, { transfer: transfer?.bytesTransferredByUserId || {}, keys: listing?.accessKeys || [] });
      } catch { /* Unreachable servers leave usage unknown. */ }
    }));
  }
  const gb = 1024 ** 3;
  const usageFor = k => {
    const m = metrics.get(k.serverId);
    if (!m) return { used: null, limit: null, remaining: null };
    const remote = m.keys.find(x => String(x.id) === String(k.outlineKeyId));
    const baseline = Number(k.usageBaselineBytes) || 0;
    const used = Math.max(0, Number(m.transfer[String(k.outlineKeyId)] || 0) - baseline);
    const limit = remote?.dataLimit?.bytes == null ? null : Math.max(0, Number(remote.dataLimit.bytes) - baseline);
    const round = n => Math.round(n / gb * 100) / 100;
    return { used: round(used), limit: limit == null ? null : round(limit),
      remaining: limit == null ? null : round(Math.max(0, limit - used)) };
  };
  for (const c of result.customers) {
    const sub = subs.filter(s => s.customerId === c.customer_id).sort((a,b) => b.id - a.id)[0];
    const key = keys.filter(k => k.customerId === c.customer_id && !k.revokedAt).sort((a,b) => b.id - a.id)[0];
    const usage = key ? usageFor(key) : { used: null, limit: null, remaining: null };
    c.plan_name = planMap.get(sub?.planId)?.name || null;
    c.server_name = key ? servers.get(key.serverId)?.name || null : null;
    c.used_gb = usage.used; c.limit_gb = usage.limit; c.remaining_gb = usage.remaining;
    c.expires_at ||= date(sub?.expiryDate) || null;
  }

  result.subscriptions = subs.map(s => ({ id: s.id, customer: byId.get(s.customerId)?.fullName,
    plan: planMap.get(s.planId)?.name || "", startDate: date(s.startDate), expiryDate: date(s.expiryDate),
    status: s.status === "active" ? "Active" : s.status === "expired" ? "Expired" : "Canceled" }));
  for (const k of keys) {
    const sub = subMap.get(k.subscriptionId);
    const usage = usageFor(k);
    result.keys.push({ id: k.id, customer: byId.get(k.customerId)?.fullName, keyName: k.keyName,
      outlineKeyId: String(k.outlineKeyId), accessUrl: k.accessUrl, publicToken: k.publicToken || null,
      serverId: k.serverId, server: servers.get(k.serverId)?.name || null,
      dataLimitGB: usage.limit ?? k.dataLimitGB ?? planMap.get(sub?.planId)?.dataLimit ?? 0,
      usedGB: usage.used, remainingGB: usage.remaining, status: k.revokedAt ? "Revoked" : "Active" });
  }
  const paymentIds = completed.map(d => d.data().ids?.payments).filter(Number.isSafeInteger);
  const paymentDocs = paymentIds.length ? await db.getAll(...paymentIds.map(id => db.doc(`payments/${id}`))) : [];
  const paymentMap = new Map(paymentDocs.filter(d => d.exists).map(d => [Number(d.id), d.data()]));
  for (const d of completed) {
    const sale = d.data(), p = paymentMap.get(sale.ids?.payments);
    // A staff sale may be visible without customer directory permission.
    if (!p || p.collectedByUid !== actor.uid || p.customerId !== sale.customerId) continue;
    result.payments.push({ id: sale.ids.payments, customer: byId.get(sale.customerId)?.fullName || "",
      plan: sale.planName, planId: sale.planId, type: sale.renewal ? "Renewal" : "New",
      amount: p.amount, method: p.method, date: date(p.createdAt), status: "Confirmed",
      rawStatus: "verified", reference: sale.reference, saleId: d.id });
  }
  for (const list of Object.values(result)) list.sort((a,b) => Number(b.id ?? b.customer_id) - Number(a.id ?? a.customer_id));
  return result;
}

export async function updateStaffCustomer(actor, input, services = staffServices) {
  requirePermission(actor, "viewOwnCustomers");
  requirePermission(actor, "createCustomers");
  const id = idOf(input.id), name = textField(input.name, "customer name"), phone = textField(input.phone, "phone number", 40);
  const { db } = services(), ref = db.doc(`customers/${id}`);
  await db.runTransaction(async tx => {
    const [customer, user, duplicates] = await Promise.all([tx.get(ref), tx.get(db.doc(`staffUsers/${actor.uid}`)),
      tx.get(db.collection("customers").where("phoneNumber", "==", phone))]);
    requireCurrent(actor, user, ["viewOwnCustomers", "createCustomers"]);
    requireOwnership(actor, customer.data());
    if (customer.data().staffProvisionLock) throw new StaffError(409, "Customer has a pending operation.");
    if (duplicates.docs.some(d => d.id !== String(id))) throw new StaffError(409, "This phone number is already registered.");
    tx.update(ref, { fullName: name, phoneNumber: phone, updatedAt: new Date().toISOString() });
    audit(tx, auditRef(db), actor, "staff_update_customer", "customer", id, "Customer details updated");
  });
  return { full_name: name };
}

function requireCurrent(actor, user, permissions) {
  const u = user.data();
  if (!u?.enabled || u.role !== "staff") throw new StaffError(403, "Permission denied.");
  for (const permission of permissions) requirePermission({ ...actor, permissions: u.permissions || [] }, permission);
}

export async function updateStaffPayment(actor, input, services = staffServices) {
  requirePermission(actor, "collectPayments");
  const saleId = textField(input.saleId, "sale ID", 80);
  if (!/^[a-zA-Z0-9-]{16,80}$/.test(saleId)) throw new StaffError(400, "Invalid sale ID.");
  const method = textField(input.method, "payment method", 40), reference = textField(input.reference, "payment reference", 120);
  if (!METHODS.includes(method)) throw new StaffError(400, "Invalid payment method.");
  const { db } = services(), saleRef = db.doc(`staffSales/${saleId}`);
  await db.runTransaction(async tx => {
    const [sale, user] = await Promise.all([tx.get(saleRef), tx.get(db.doc(`staffUsers/${actor.uid}`))]);
    requireCurrent(actor, user, ["collectPayments"]);
    const s = sale.data();
    if (!s || s.staffUid !== actor.uid || s.status !== "completed") throw new StaffError(404, "Sale not found.");
    const newId = paymentReferenceId(actor.uid, method, reference);
    const [customer, payment, reservation] = await Promise.all([
      tx.get(db.doc(`customers/${s.customerId}`)), tx.get(db.doc(`payments/${s.ids.payments}`)),
      tx.get(db.doc(`staffPaymentReferences/${newId}`)),
    ]);
    requireOwnership(actor, customer.data());
    if (!payment.exists || payment.data().collectedByUid !== actor.uid) throw new StaffError(404, "Payment not found.");
    if (reservation.exists && reservation.data().saleId !== saleId) throw new StaffError(409, "This payment reference was already recorded.");
    if (s.referenceId && s.referenceId !== newId) tx.delete(db.doc(`staffPaymentReferences/${s.referenceId}`));
    tx.set(db.doc(`staffPaymentReferences/${newId}`), { saleId, staffUid: actor.uid });
    tx.update(saleRef, { method, reference, referenceId: newId });
    tx.update(payment.ref, { method, reference, updatedAt: new Date().toISOString() });
    audit(tx, auditRef(db), actor, "staff_update_payment", "payment", s.ids.payments, "Payment method or reference updated");
  });
  return { ok: true };
}

export async function updateStaffKey(actor, input, services = staffServices, request = outlineRequest) {
  requirePermission(actor, "viewOwnCustomers");
  requirePermission(actor, "issueKeys");
  const id = idOf(input.id), name = textField(input.keyName, "key name", 120), limit = Number(input.dataLimitGB);
  if (!Number.isFinite(limit) || limit < 0 || !Number.isSafeInteger(Math.round(limit * 1024 ** 3))) throw new StaffError(400, "Invalid data limit.");
  const { db } = services();
  const [key, user] = await Promise.all([db.doc(`accessKeys/${id}`).get(), db.doc(`staffUsers/${actor.uid}`).get()]);
  requireCurrent(actor, user, ["viewOwnCustomers", "issueKeys"]);
  const k = key.data();
  if (!k || k.revokedAt) throw new StaffError(404, "Active key not found.");
  const customer = await db.doc(`customers/${k.customerId}`).get();
  requireOwnership(actor, customer.data());
  if (customer.data().staffProvisionLock) throw new StaffError(409, "Customer has a pending operation.");
  const server = await db.doc(`servers/${k.serverId}`).get();
  if (!server.exists || !server.data().apiUrl) throw new StaffError(409, "Server unavailable.");
  const url = server.data().apiUrl;
  try {
    await request(url, "PUT", `/access-keys/${encodeURIComponent(k.outlineKeyId)}/name`, { name }, k.serverId);
    await request(url, limit ? "PUT" : "DELETE", `/access-keys/${encodeURIComponent(k.outlineKeyId)}/data-limit`,
      limit ? { limit: { bytes: (Number(k.usageBaselineBytes) || 0) + Math.round(limit * 1024 ** 3) } } : undefined, k.serverId);
    const batch = db.batch();
    batch.update(key.ref, { keyName: name, dataLimitGB: limit, updatedAt: new Date().toISOString() });
    audit(batch, auditRef(db), actor, "staff_update_key", "access_key", id, "Key name or limit updated");
    await batch.commit();
  } catch {
    throw new StaffError(503, "Key update could not be confirmed. Ask an owner to check the server before retrying.");
  }
  return { ok: true };
}
