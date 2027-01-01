import { createHash } from "node:crypto";
import { getAdminUids } from "../messaging/firebaseAuth.js";
import { dashboardSetupBase, dashboardSetupLink } from "./setupUrl.js";
import { staffServices, requireOwner, audit, auditRef } from "./firebase.js";
import { StaffError, validatePermissions, textField, outstandingAfterSettlement, positiveInteger } from "./policy.js";

export async function listUsers(actor) {
  requireOwner(actor);
  const { db } = staffServices();
  const [users, balances] = await Promise.all([
    db.collection("staffUsers").get(), db.collection("staffBalances").get(),
  ]);
  const byUid = new Map(balances.docs.map(d => [d.id, d.data()]));
  return users.docs.map(d => {
    const u = d.data(), b = byUid.get(d.id) || {};
    return { uid: d.id, name: u.name, email: u.email, enabled: u.enabled === true,
      permissions: u.permissions || [], deleted: Boolean(u.deletedAt), deletionPending: Boolean(u.deletionPending),
      collected: b.collected || 0, settled: b.settled || 0 };
  }).filter(u => !u.deleted || u.collected > u.settled);
}

export async function createUser(actor, input) {
  requireOwner(actor);
  const name = textField(input.name, "name", 100);
  const email = textField(input.email, "email", 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new StaffError(400, "Enter a valid email.");
  const permissions = validatePermissions(input.permissions);
  const setupBase = dashboardSetupBase();
  const { auth, db } = staffServices();
  let user;
  try {
    user = await auth.createUser({ email, displayName: name });
  } catch (e) {
    if (e.code === "auth/email-already-exists") throw new StaffError(409, "This email already has an account.");
    throw new StaffError(503, "Could not create the authentication account.");
  }
  const ref = db.collection("staffUsers").doc(user.uid);
  try {
    const setupLink = dashboardSetupLink(await auth.generatePasswordResetLink(email), setupBase);
    const batch = db.batch();
    batch.create(ref, { name, email, role: "staff", enabled: true, permissions,
      createdBy: actor.uid, createdAt: new Date().toISOString() });
    audit(batch, auditRef(db), actor, "create_staff", "staff", user.uid, "Staff account created");
    await batch.commit();
    return { uid: user.uid, setupLink };
  } catch {
    // A commit may have succeeded even if its response was lost. Only remove
    // the Auth user when Firestore confirms the permission record is absent.
    const saved = await ref.get().then(snap => snap.exists).catch(() => null);
    if (saved === false) await auth.deleteUser(user.uid).catch(() => {});
    throw new StaffError(503, "Staff setup failed. Check the account and regenerate its setup link if needed.");
  }
}

export async function updateUser(actor, input, services = staffServices) {
  requireOwner(actor);
  const uid = textField(input.uid, "staff ID", 128);
  if (uid.includes("/") || typeof input.enabled !== "boolean") throw new StaffError(400, "Invalid staff update.");
  const permissions = validatePermissions(input.permissions);
  const { db, auth } = services();
  const ref = db.collection("staffUsers").doc(uid);
  await db.runTransaction(async tx => {
    const snap = await tx.get(ref);
    if (!snap.exists || snap.data().role !== "staff" || snap.data().deletedAt || snap.data().deletionPending) throw new StaffError(404, "Staff account not found.");
    tx.update(ref, { permissions, enabled: input.enabled, updatedAt: new Date().toISOString(), updatedBy: actor.uid });
    audit(tx, auditRef(db), actor, "update_staff", "staff", uid, "Permissions or status updated");
  });
  if (!input.enabled) {
    try {
      await auth.updateUser(uid, { disabled: true });
      await auth.revokeRefreshTokens(uid);
    } catch {
      throw new StaffError(503, "Access was disabled in the dashboard. Authentication disable needs retry.");
    }
  } else {
    try {
      await auth.updateUser(uid, { disabled: false });
    } catch {
      throw new StaffError(503, "Could not enable the authentication account.");
    }
  }
  return { ok: true };
}

// Remove the login while retaining the staff identity for ownership and accounting.
// No customer, key, sale, payment or settlement documents are deleted.
export async function deleteUser(actor, input, services = staffServices) {
  requireOwner(actor);
  const uid = textField(input.uid, "staff ID", 128);
  if (uid.includes("/") || uid === actor.uid || getAdminUids().includes(uid)) {
    throw new StaffError(403, "Owner accounts cannot be deleted here.");
  }
  const { db, auth } = services();
  const ref = db.collection("staffUsers").doc(uid);
  await db.runTransaction(async tx => {
    const snap = await tx.get(ref);
    const user = snap.data();
    if (!user || user.role !== "staff") throw new StaffError(404, "Staff account not found.");
    if (user.deletedAt) return;
    tx.update(ref, { enabled: false, permissions: [], deletionPending: true, updatedAt: new Date().toISOString() });
  });
  try {
    await auth.deleteUser(uid);
  } catch (error) {
    // A retry after a successful Auth deletion can return user-not-found.
    if (error?.code !== "auth/user-not-found") {
      throw new StaffError(503, "Staff access is disabled. Retry deletion to finish removing the login.");
    }
  }
  await db.runTransaction(async tx => {
    const snap = await tx.get(ref);
    if (!snap.exists || snap.data().role !== "staff") throw new StaffError(404, "Staff account not found.");
    if (snap.data().deletedAt) return;
    tx.update(ref, { enabled: false, permissions: [], deletionPending: false, deletedAt: new Date().toISOString(), deletedBy: actor.uid });
    audit(tx, auditRef(db), actor, "delete_staff", "staff", uid, "Staff login deleted; customer and financial records retained");
  });
  return { ok: true };
}

export async function settle(actor, input, services = staffServices) {
  requireOwner(actor);
  const uid = textField(input.uid, "staff ID", 128);
  if (uid.includes("/")) throw new StaffError(400, "Invalid staff ID.");
  const amount = positiveInteger(input.amount, "settlement amount");
  const reference = textField(input.reference, "settlement reference", 120);
  const { db } = services();
  const balanceRef = db.collection("staffBalances").doc(uid);
  const settlementId = createHash("sha256").update(JSON.stringify([uid, reference.toLowerCase()])).digest("hex");
  const settlementRef = db.collection("staffSettlements").doc(settlementId);
  await db.runTransaction(async tx => {
    const [user, balance, previous] = await Promise.all([
      tx.get(db.collection("staffUsers").doc(uid)), tx.get(balanceRef), tx.get(settlementRef),
    ]);
    if (previous.exists) throw new StaffError(409, "This settlement reference was already recorded.");
    if (!user.exists || user.data().role !== "staff") throw new StaffError(404, "Staff account not found.");
    const b = balance.data() || { collected: 0, settled: 0 };
    const settled = outstandingAfterSettlement(b.collected, b.settled, amount);
    tx.set(balanceRef, { ...b, settled }, { merge: true });
    tx.create(settlementRef, { staffUid: uid, amount, reference, recordedBy: actor.uid, at: new Date().toISOString() });
    audit(tx, auditRef(db), actor, "staff_settlement", "staff", uid, `Settlement ${settlementRef.id}`);
  });
  return { ok: true };
}

export async function setupLink(actor, input) {
  requireOwner(actor);
  const uid = textField(input.uid, "staff ID", 128);
  if (uid.includes("/")) throw new StaffError(400, "Invalid staff ID.");
  const { db, auth } = staffServices();
  const user = await db.collection("staffUsers").doc(uid).get();
  if (!user.exists || user.data().role !== "staff" || !user.data().enabled || user.data().deletedAt || user.data().deletionPending) throw new StaffError(404, "Staff account not found.");
  const setupBase = dashboardSetupBase();
  const link = dashboardSetupLink(await auth.generatePasswordResetLink(user.data().email), setupBase);
  const batch = db.batch();
  audit(batch, auditRef(db), actor, "staff_password_setup", "staff", uid, "Password setup link generated");
  await batch.commit();
  return { setupLink: link };
}

export async function activity(actor, input) {
  requireOwner(actor);
  const uid = textField(input.uid, "staff ID", 128);
  if (uid.includes("/")) throw new StaffError(400, "Invalid staff ID.");
  const { db } = staffServices();
  const snap = await db.collection("staffSales").where("staffUid", "==", uid).get();
  return snap.docs.map(d => {
    const s = d.data();
    return { id: d.id, customerId: s.customerId, planName: s.planName, amount: s.amount,
      reference: s.reference, status: s.status, at: s.createdAt };
  }).sort((a,b) => b.at.localeCompare(a.at));
}
