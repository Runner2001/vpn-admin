import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getAdminUids } from "../messaging/firebaseAuth.js";
import { StaffError } from "./policy.js";

let services;
export function staffServices() {
  if (services) return services;
  let credentials;
  try {
    const raw = process.env.STAFF_SERVICE_ACCOUNT_JSON;
    if (!raw) throw new Error();
    credentials = JSON.parse(raw);
    if (!credentials.project_id || !credentials.client_email || !credentials.private_key) throw new Error();
  } catch {
    throw new StaffError(503, "Staff service account is not configured.");
  }
  const app = getApps().find(a => a.name === "staff") ||
    initializeApp({ credential: cert(credentials), projectId: credentials.project_id }, "staff");
  services = { auth: getAuth(app), db: getFirestore(app), FieldValue };
  return services;
}

export async function authenticate(req) {
  const token = String(req.headers.authorization || "").match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) throw new StaffError(401, "Sign in required.");
  const { auth, db } = staffServices();
  let claims;
  try {
    claims = await auth.verifyIdToken(token, true);
  } catch {
    throw new StaffError(401, "Your session is invalid or expired.");
  }
  if (getAdminUids().includes(claims.uid)) return { uid: claims.uid, role: "owner", permissions: [] };
  const snap = await db.collection("staffUsers").doc(claims.uid).get();
  const user = snap.data();
  if (!user || user.enabled !== true || user.role !== "staff") throw new StaffError(403, "Account access denied.");
  return { uid: claims.uid, role: "staff", permissions: Array.isArray(user.permissions) ? user.permissions : [] };
}

export function requireOwner(actor) {
  if (actor.role !== "owner") throw new StaffError(403, "Owner access required.");
}

export function auditRef(db) {
  return db.collection("adminLogs").doc();
}

export function audit(tx, ref, actor, action, targetType, targetId, details) {
  tx.set(ref, {
    adminUid: actor.uid, action, targetType, targetId, details,
    result: "success", at: new Date().toISOString(),
  });
}

export function nextIds(counters, names) {
  const result = {};
  const updates = {};
  for (const name of names) {
    const value = Number(counters[name] || 0) + 1;
    if (!Number.isSafeInteger(value) || value < 1) throw new StaffError(500, "Invalid ID counter.");
    result[name] = value;
    updates[name] = value;
  }
  return { result, updates };
}
