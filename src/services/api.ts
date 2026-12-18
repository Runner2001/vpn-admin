// All data access for the dashboard. This file replaces the whole Express + PostgreSQL backend:
//
//   login / session     -> Firebase Authentication (email + password)
//   customers, plans,   -> Cloud Firestore (access limited to the admins listed in firestore.rules)
//   payments, keys...
//   VPN keys and usage  -> the Outline management API, called straight from the browser
//
// The exported `api` object keeps the same method names and return shapes as the old REST client,
// so the pages in App.tsx barely changed.

import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  runTransaction,
  where,
  writeBatch,
  type Transaction,
} from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import {
  GB,
  OutlineError,
  cleanApiUrl,
  getOutlineClient,
  hostOf,
  isValidApiUrl,
  summarizeUsage,
  toGB,
  type ConnectionMap,
  type KeyUsageMap,
} from "./outline";

/* ------------------------------------------------------------------ */
/* Types and errors                                                    */
/* ------------------------------------------------------------------ */

export interface AuthUser {
  id?: string | number;
  name: string;
  email: string;
  role?: string;
}

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface PaymentInput {
  plan_id: number;
  amount: number;
  method: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = { id: number } & Record<string, any>;

const DAY_MS = 24 * 60 * 60 * 1000;

function fail(status: number, message: string): never {
  throw new ApiError(message, status);
}

// Turns Firebase / Outline errors into plain messages the UI can show.
function translate(err: unknown): Error {
  if (err instanceof ApiError) return err;
  if (err instanceof OutlineError) return new ApiError(err.message, 502);

  const code = typeof err === "object" && err !== null ? (err as { code?: string }).code : undefined;
  switch (code) {
    case "permission-denied":
      return new ApiError(
        "Access denied. This account is not on the admin list in firestore.rules (or the rules are not published yet).",
        403
      );
    case "unauthenticated":
      return new ApiError("Please sign in again.", 401);
    case "unavailable":
      return new ApiError("Could not reach Firebase. Check your internet connection.", 503);
    case "resource-exhausted":
      return new ApiError("Today's free Firebase quota is used up. It resets daily.", 429);
    case "failed-precondition":
      return new ApiError(`Firestore needs a setup step: ${(err as Error).message}`, 400);
    default:
      return err instanceof Error ? err : new Error("Unexpected error");
  }
}

// Wraps every public method so errors are translated in one place.
function guarded<A extends unknown[], R>(fn: (...args: A) => Promise<R>) {
  return async (...args: A): Promise<R> => {
    try {
      return await fn(...args);
    } catch (e) {
      throw translate(e);
    }
  };
}

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

const nowIso = () => new Date().toISOString();
const randomPublicToken = () => {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
};
const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtDate = (iso?: string | null): string | null => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : ymd(d);
};
// For lists that always show a date column
const dateOrBlank = (iso?: string | null): string => fmtDate(iso) ?? "";
const titleCase = (v?: string | null) => (v ? String(v).charAt(0).toUpperCase() + String(v).slice(1) : "");

function parsePayment(body: Partial<PaymentInput>): PaymentInput {
  const plan_id = Number(body.plan_id);
  const amount = Number(body.amount);
  const method = body.method ? String(body.method).trim() : "";
  if (!Number.isInteger(plan_id) || plan_id <= 0) fail(400, "Please select a plan");
  if (!Number.isFinite(amount) || amount <= 0) fail(400, "Payment amount must be greater than 0");
  if (!method) fail(400, "Payment method is required");
  return { plan_id, amount, method };
}

function parsePlanInput(data: { name: string; price: number; duration: number; dataLimit: number }) {
  const name = String(data?.name || "").trim();
  const price = Number(data?.price);
  const duration = Number(data?.duration);
  const dataLimit = Number(data?.dataLimit || 0);
  if (
    !name ||
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isInteger(duration) ||
    duration <= 0 ||
    !Number.isInteger(dataLimit) ||
    dataLimit < 0
  ) {
    fail(400, "Valid name, price, whole-number duration (days) and whole-number data limit (GB) are required");
  }
  return { name, price, duration, dataLimit };
}

// null = left blank, NaN = invalid, otherwise the number
function parseOptionalNumber(value: unknown, opts: { min: number; max?: number; integer?: boolean }): number | null {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < opts.min || (opts.max != null && n > opts.max) || (opts.integer && !Number.isInteger(n))) {
    return Number.NaN;
  }
  return n;
}

/* ------------------------------------------------------------------ */
/* Firestore access with a small in-memory cache                       */
/* ------------------------------------------------------------------ */
// Firestore's free plan allows 50,000 document reads per day. Pages here load whole collections
// (fine for a few hundred customers), so lists are cached for 30 s and the cache is cleared after
// every write this app makes.

const LIST_TTL_MS = 30_000;
const listCache = new Map<string, { at: number; value: Promise<Row[]> }>();

function listDocs(name: string, fresh = false): Promise<Row[]> {
  const hit = listCache.get(name);
  if (!fresh && hit && Date.now() - hit.at < LIST_TTL_MS) return hit.value;
  const value = getDocs(collection(db, name)).then((snap) =>
    snap.docs.map((d) => ({ ...d.data(), id: Number(d.id) }) as Row)
  );
  listCache.set(name, { at: Date.now(), value });
  value.catch(() => listCache.delete(name));
  return value;
}

function invalidate() {
  listCache.clear();
}

async function getRow(name: string, id: number | string): Promise<Row | null> {
  const snap = await getDoc(doc(db, name, String(id)));
  return snap.exists() ? ({ ...snap.data(), id: Number(snap.id) } as Row) : null;
}

async function queryRows(name: string, field: string, value: string | number): Promise<Row[]> {
  const snap = await getDocs(query(collection(db, name), where(field, "==", value)));
  return snap.docs.map((d) => ({ ...d.data(), id: Number(d.id) }) as Row);
}

// Sequential ids (1, 2, 3 ...) so the tables keep showing short numbers instead of Firestore's
// random ids. Counters live in one document, meta/counters, and are bumped inside the same
// transaction that creates the new documents. Call this before the transaction writes anything.
async function allocate<K extends string>(tx: Transaction, names: K[]): Promise<Record<K, number>> {
  const ref = doc(db, "meta", "counters");
  const snap = await tx.get(ref);
  const current = (snap.exists() ? snap.data() : {}) as Record<string, number>;
  const out = {} as Record<K, number>;
  const next: Record<string, number> = {};
  for (const n of names) {
    const v = Number(current[n] || 0) + 1;
    out[n] = v;
    next[n] = v;
  }
  tx.set(ref, next, { merge: true });
  return out;
}

function logAction(action: string, targetType: string, targetId: number, details: string) {
  const u = auth.currentUser;
  return {
    adminUid: u?.uid ?? null,
    adminEmail: u?.email ?? null,
    action,
    targetType,
    targetId,
    details,
    result: "success",
    at: nowIso(),
  };
}

/* ------------------------------------------------------------------ */
/* Business helpers                                                    */
/* ------------------------------------------------------------------ */

// What the badge shows. Stored status is lowercase (active, pending, expired, canceled).
function subscriptionStatus(s: Row): string {
  const st = String(s.status || "").toLowerCase();
  if (st === "active") {
    const left = Date.parse(s.expiryDate) - Date.now();
    if (left < 0) return "Expired";
    return left <= 7 * DAY_MS ? "Expiring Soon" : "Active";
  }
  if (st === "canceled") return "Revoked";
  return titleCase(st);
}

// Marks subscriptions whose expiry date has passed as expired (the old backend did this with SQL).
async function refreshSubscriptionStatuses(subs: Row[]) {
  const now = Date.now();
  const stale = subs.filter(
    (s) => ["active", "pending"].includes(String(s.status)) && Date.parse(s.expiryDate) < now
  );
  if (!stale.length) return;
  const batch = writeBatch(db);
  for (const s of stale) batch.update(doc(db, "subscriptions", String(s.id)), { status: "expired" });
  await batch.commit();
  for (const s of stale) s.status = "expired";
  invalidate();
}

const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate(); // m is 0-based

// The reset day is 1 to 31. In shorter months the reset happens on the last day of the month.
function cycleInfo(resetDay: number | null, now = new Date()) {
  const day = Number(resetDay);
  if (!Number.isInteger(day) || day < 1 || day > 31) {
    return { cycleStart: null, nextReset: null, daysToReset: null };
  }
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const resetIn = (y: number, m: number) => new Date(y, m, Math.min(day, daysInMonth(y, m)));

  let start = resetIn(today.getFullYear(), today.getMonth());
  if (start > today) start = resetIn(today.getFullYear(), today.getMonth() - 1);
  const next = resetIn(start.getFullYear(), start.getMonth() + 1);

  return {
    cycleStart: ymd(start),
    nextReset: ymd(next),
    daysToReset: Math.round((next.getTime() - today.getTime()) / DAY_MS),
  };
}

function clientFor(server: Row) {
  return getOutlineClient(String(server.apiUrl));
}

// Usage per server. An unreachable server just means no usage numbers for its keys.
async function usageByServer(serverIds: number[], servers: Row[]): Promise<Record<number, KeyUsageMap>> {
  const out: Record<number, KeyUsageMap> = {};
  await Promise.all(
    [...new Set(serverIds)].map(async (id) => {
      const sv = servers.find((s) => s.id === id);
      if (!sv) return;
      try {
        out[id] = await clientFor(sv).getKeyUsageMap();
      } catch (e) {
        console.error(`Outline usage lookup failed for server #${id}:`, e instanceof Error ? e.message : e);
        out[id] = {};
      }
    })
  );
  return out;
}

const latestBy = (rows: Row[]) => rows.reduce<Row | null>((best, r) => (!best || r.id > best.id ? r : best), null);

/* ------------------------------------------------------------------ */
/* Servers                                                             */
/* ------------------------------------------------------------------ */

async function loadServers(stats: boolean) {
  const [servers, keys] = await Promise.all([listDocs("servers"), listDocs("accessKeys")]);
  const list = [...servers].sort((a, b) => a.id - b.id);

  return Promise.all(
    list.map(async (s) => {
      const base = {
        id: s.id,
        name: String(s.name),
        host: hostOf(String(s.apiUrl)), // never the secret path
        simulated: false,
        active: s.active !== false,
        purchasedGB: (s.purchasedGB ?? null) as number | null,
        resetDay: (s.resetDay ?? null) as number | null,
        activeKeys: keys.filter((k) => k.serverId === s.id && !k.revokedAt).length,
        ...cycleInfo(s.resetDay ?? null),
        createdAt: null as string | null,
        version: null as string | null,
        status: null as string | null,
        error: null as string | null,
        trustUrl: null as string | null,
        usedGB: null as number | null,
        remainingGB: null as number | null,
      };
      if (!stats) return base;

      try {
        const client = clientFor(s);
        const [usage, info] = await Promise.allSettled([client.getTotalUsageBytes(), client.getServerInfo()]);
        if (usage.status === "rejected" && info.status === "rejected") throw usage.reason;

        const usedGB = usage.status === "fulfilled" ? toGB(usage.value) : null;
        const remainingGB =
          usedGB == null || base.purchasedGB == null
            ? null
            : Math.max(0, Math.round((base.purchasedGB - usedGB) * 100) / 100);
        return {
          ...base,
          status: "Online" as string | null,
          usedGB,
          remainingGB,
          createdAt: info.status === "fulfilled" ? info.value.createdAt : null,
          version: info.status === "fulfilled" ? (info.value.version ?? null) : null,
        };
      } catch (e) {
        const message = e instanceof Error ? e.message : "Could not reach the server.";
        console.error(`Outline server #${s.id} unreachable: ${message}`);
        const origin = hostOf(String(s.apiUrl));
        return {
          ...base,
          status: "Unreachable" as string | null,
          error: message,
          // Opening the origin is enough to trigger the certificate warning. Keeping the
          // management secret out of this URL also keeps it out of browser history.
          trustUrl: (e instanceof OutlineError && e.trustUrl) || (origin ? `${origin}/` : null),
        };
      }
    })
  );
}

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */

function toAuthUser(u: User): AuthUser {
  const email = u.email || "";
  return { id: u.uid, name: u.displayName || email.split("@")[0] || "Admin", email, role: "Admin" };
}

export function subscribeAuth(cb: (user: AuthUser | null) => void): () => void {
  return onAuthStateChanged(auth, (u) => cb(u ? toAuthUser(u) : null));
}

async function login(email: string, password: string): Promise<{ user: AuthUser }> {
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return { user: toAuthUser(cred.user) };
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "auth/too-many-requests") fail(429, "Too many attempts. Wait a few minutes and try again.");
    if (code === "auth/network-request-failed") fail(503, "Network error. Check your internet connection.");
    if (code === "auth/operation-not-allowed")
      fail(400, "Email/password sign-in is not enabled. Turn it on in Firebase console > Authentication > Sign-in method.");
    if (code === "auth/invalid-api-key" || code === "auth/api-key-not-valid")
      fail(400, "The Firebase config in src/firebaseConfig.ts is not valid.");
    fail(401, "Invalid email or password");
  }
}

async function logout() {
  invalidate();
  await signOut(auth);
}

/* ------------------------------------------------------------------ */
/* The API                                                             */
/* ------------------------------------------------------------------ */

export const api = {
  login,
  logout,

  /* ---------- dashboard ---------- */

  getDashboard: guarded(async (range?: { startDate?: string; endDate?: string }) => {
    const [customers, subs, payments, plans] = await Promise.all([
      listDocs("customers"),
      listDocs("subscriptions"),
      listDocs("payments"),
      listDocs("plans"),
    ]);
    await refreshSubscriptionStatuses(subs);

    const startMs = range?.startDate ? new Date(`${range.startDate}T00:00:00`).getTime() : null;
    const endMs = range?.endDate ? new Date(`${range.endDate}T23:59:59.999`).getTime() : null;
    const inRange = (iso?: string | null) => {
      if (startMs == null && endMs == null) return true;
      if (!iso) return false;
      const t = Date.parse(iso);
      if (Number.isNaN(t)) return false;
      if (startMs != null && t < startMs) return false;
      if (endMs != null && t > endMs) return false;
      return true;
    };

    const now = Date.now();
    const active = subs.filter((s) => s.status === "active");
    const expired = subs.filter((s) => s.status === "expired");
    const expiringSoonList = active
      .filter((s) => {
        const t = Date.parse(s.expiryDate);
        return t >= now && t <= now + 7 * DAY_MS;
      })
      .sort((a, b) => Date.parse(a.expiryDate) - Date.parse(b.expiryDate));

    const paymentsInRange = payments.filter((p) =>
      inRange(p.status === "verified" ? (p.confirmedAt ?? p.createdAt) : p.createdAt)
    );
    const verifiedInRange = paymentsInRange.filter((p) => p.status === "verified");
    const pendingInRange = paymentsInRange.filter(
      (p) => p.status === "pending" || p.status === "processing"
    );

    const customersInRange = customers.filter((c) => inRange(c.createdAt));
    const subsInRange = subs.filter((s) => inRange(s.startDate ?? s.createdAt));

    const methodMap = new Map<string, { amount: number; count: number }>();
    const planMap = new Map<string, { amount: number; count: number }>();
    for (const p of verifiedInRange) {
      const amt = Number(p.amount || 0);
      const method = String(p.method || "Other");
      const m = methodMap.get(method) ?? { amount: 0, count: 0 };
      m.amount += amt;
      m.count += 1;
      methodMap.set(method, m);

      const planId = p.planId ?? subs.find((s) => s.id === p.subscriptionId)?.planId;
      const planName = plans.find((x) => x.id === planId)?.name ?? "Unknown Plan";
      const pl = planMap.get(planName) ?? { amount: 0, count: 0 };
      pl.amount += amt;
      pl.count += 1;
      planMap.set(planName, pl);
    }

    const paymentLabel: Record<string, string> = {
      pending: "Pending",
      processing: "Pending",
      verified: "Confirmed",
      failed: "Failed",
      refunded: "Refunded",
    };

    const recentSubscriptions = [...subsInRange]
      .sort((a, b) => b.id - a.id)
      .slice(0, 5)
      .map((s) => ({
        id: s.id,
        customer: customers.find((c) => c.id === s.customerId)?.fullName ?? "Unknown Customer",
        plan: plans.find((p) => p.id === s.planId)?.name ?? "Unknown Plan",
        startDate: dateOrBlank(s.startDate),
        expiryDate: dateOrBlank(s.expiryDate),
        status: subscriptionStatus(s),
      }));

    const recentPayments = [...paymentsInRange]
      .sort((a, b) => b.id - a.id)
      .slice(0, 5)
      .map((p) => {
        const planId = p.planId ?? subs.find((s) => s.id === p.subscriptionId)?.planId;
        return {
          id: p.id,
          customer: customers.find((c) => c.id === p.customerId)?.fullName ?? "Unknown Customer",
          plan: plans.find((x) => x.id === planId)?.name ?? "—",
          type: String(p.type || "—"),
          amount: Number(p.amount || 0),
          method: String(p.method || "—"),
          date: dateOrBlank(p.createdAt),
          status: paymentLabel[p.status] ?? titleCase(p.status),
        };
      });

    return {
      stats: {
        totalCustomers: customers.filter((c) => c.status === "Active").length,
        newCustomers: customersInRange.length,
        activeSubscriptions: active.length,
        expiredSubscriptions: expired.length,
        totalRevenue: verifiedInRange.reduce((sum, p) => sum + Number(p.amount || 0), 0),
        confirmedPaymentsCount: verifiedInRange.length,
        pendingRevenue: pendingInRange.reduce((sum, p) => sum + Number(p.amount || 0), 0),
        pendingPaymentsCount: pendingInRange.length,
        expiringSoon: expiringSoonList.length,
      },
      recentSubscriptions,
      recentPayments,
      expiringSubscriptions: expiringSoonList.slice(0, 8).map((s) => ({
        id: s.id,
        customer: customers.find((c) => c.id === s.customerId)?.fullName ?? "Unknown Customer",
        plan: plans.find((p) => p.id === s.planId)?.name ?? "Unknown Plan",
        expiryDate: dateOrBlank(s.expiryDate),
        daysLeft: Math.max(0, Math.ceil((Date.parse(s.expiryDate) - now) / DAY_MS)),
        status: subscriptionStatus(s),
      })),
      revenueByMethod: [...methodMap.entries()]
        .map(([label, v]) => ({ label, ...v }))
        .sort((a, b) => b.amount - a.amount),
      revenueByPlan: [...planMap.entries()]
        .map(([label, v]) => ({ label, ...v }))
        .sort((a, b) => b.amount - a.amount),
    };
  }),

  /* ---------- customers ---------- */

  getCustomers: guarded(async (search: string = "") => {
    const [customers, subs, keys, plans, servers] = await Promise.all([
      listDocs("customers"),
      listDocs("subscriptions"),
      listDocs("accessKeys"),
      listDocs("plans"),
      listDocs("servers"),
    ]);

    const q = search.trim().toLowerCase();
    const matches = (c: Row) =>
      !q ||
      [c.id, c.fullName, c.phoneNumber, c.status].some((v) => String(v ?? "").toLowerCase().includes(q));

    const rows = customers
      .filter(matches)
      .sort((a, b) => b.id - a.id)
      .map((c) => {
        const sub = latestBy(subs.filter((s) => s.customerId === c.id));
        const key = sub ? latestBy(keys.filter((k) => k.subscriptionId === sub.id && !k.revokedAt)) : null;
        const serverId: number | null = key?.serverId ?? sub?.serverId ?? null;
        return {
          key,
          serverId,
          row: {
            customer_id: c.id,
            full_name: String(c.fullName),
            phone_number: String(c.phoneNumber),
            status: String(c.status),
            plan_name: sub ? ((plans.find((p) => p.id === sub.planId)?.name ?? null) as string | null) : null,
            expires_at: sub ? fmtDate(sub.expiryDate) : null,
            server_id: serverId,
            server_name: serverId != null ? ((servers.find((s) => s.id === serverId)?.name ?? null) as string | null) : null,
          },
        };
      });

    // Usage comes from each customer's own Outline server.
    const usage = await usageByServer(
      rows.filter((r) => r.key && r.serverId != null).map((r) => r.serverId as number),
      servers
    );

    return rows.map((r) => ({
      ...r.row,
      ...summarizeUsage(
        r.serverId != null ? usage[r.serverId] : undefined,
        r.key?.outlineKeyId,
        r.key?.usageBaselineBytes
      ),
    }));
  }),

  // New customer: customer + subscription + pending payment in one step.
  // Outline is not touched here; the key is created when the payment is confirmed.
  createCustomer: guarded(
    async (p: PaymentInput & { full_name: string; phone_number: string; server_id: number }) => {
      const fullName = String(p.full_name || "").trim();
      const phone = String(p.phone_number || "").trim();
      if (!fullName || !phone) fail(400, "Full name and phone number are required");
      const pay = parsePayment(p);

      const serverId = Number(p.server_id);
      if (!Number.isInteger(serverId) || serverId <= 0) fail(400, "Please select a server");

      const [plan, server, samePhone] = await Promise.all([
        getRow("plans", pay.plan_id),
        getRow("servers", serverId),
        queryRows("customers", "phoneNumber", phone),
      ]);
      if (!plan) fail(400, "Plan not found");
      if (!server || server.active === false) fail(400, "Server not found or disabled");
      if (samePhone.length) {
        fail(409, "A customer with this phone number already exists. Use Renew on that customer instead.");
      }

      const created = nowIso();
      const result = await runTransaction(db, async (tx) => {
        const ids = await allocate(tx, ["customers", "subscriptions", "payments"]);
        tx.set(doc(db, "customers", String(ids.customers)), {
          fullName,
          phoneNumber: phone,
          status: "Inactive", // becomes Active when the first payment is confirmed
          createdAt: created,
        });
        // Placeholder dates; they are reset when the payment is confirmed.
        tx.set(doc(db, "subscriptions", String(ids.subscriptions)), {
          customerId: ids.customers,
          planId: plan.id,
          serverId,
          startDate: created,
          expiryDate: new Date(Date.now() + Number(plan.duration) * DAY_MS).toISOString(),
          status: "pending",
          createdAt: created,
        });
        tx.set(doc(db, "payments", String(ids.payments)), {
          customerId: ids.customers,
          subscriptionId: ids.subscriptions,
          planId: plan.id,
          type: "New",
          amount: pay.amount,
          method: pay.method,
          status: "pending",
          createdAt: created,
        });
        return ids;
      });

      invalidate();
      return {
        customer: { customer_id: result.customers, full_name: fullName, phone_number: phone, status: "Inactive" },
        subscription_id: result.subscriptions,
        payment: { payment_id: result.payments, payment_status: "pending" },
      };
    }
  ),

  // Rebuy: existing customer, new plan + pending payment. The current subscription keeps running
  // until the payment is confirmed.
  renewCustomer: guarded(async (customerId: string | number, data: PaymentInput) => {
    const id = Number(customerId);
    if (!Number.isInteger(id)) fail(400, "Invalid customer id");
    const pay = parsePayment(data || {});

    const [plan, subs, payments] = await Promise.all([
      getRow("plans", pay.plan_id),
      queryRows("subscriptions", "customerId", id),
      queryRows("payments", "customerId", id),
    ]);
    if (!plan) fail(400, "Plan not found");
    const sub = latestBy(subs);
    if (!sub) fail(404, "Customer has no subscription yet");
    if (payments.some((p) => p.status === "pending" || p.status === "processing")) {
      fail(409, "This customer already has a pending payment. Confirm it first.");
    }

    const paymentId = await runTransaction(db, async (tx) => {
      const ids = await allocate(tx, ["payments"]);
      tx.set(doc(db, "payments", String(ids.payments)), {
        customerId: id,
        subscriptionId: sub.id,
        planId: plan.id,
        type: "Renewal",
        amount: pay.amount,
        method: pay.method,
        status: "pending",
        createdAt: nowIso(),
      });
      return ids.payments;
    });

    invalidate();
    return { payment: { payment_id: paymentId, payment_status: "pending" } };
  }),

  updateCustomer: guarded(
    async (customerId: string | number, data: { full_name: string; phone_number: string; status: string }) => {
      const cid = Number(customerId);
      if (!Number.isInteger(cid) || cid <= 0) fail(400, "Invalid customer id");
      const existing = await getRow("customers", cid);
      if (!existing) fail(404, "Customer not found");

      const fullName = String(data?.full_name || "").trim();
      const phone = String(data?.phone_number || "").trim();
      const status = data?.status === "Active" ? "Active" : "Inactive";
      if (!fullName || !phone) fail(400, "Full name and phone number are required");

      const samePhone = await queryRows("customers", "phoneNumber", phone);
      if (samePhone.some((c) => c.id !== cid)) {
        fail(409, "Another customer already uses this phone number.");
      }

      const batch = writeBatch(db);
      batch.update(doc(db, "customers", String(cid)), {
        fullName,
        phoneNumber: phone,
        status,
        updatedAt: nowIso(),
      });
      batch.set(
        doc(collection(db, "adminLogs")),
        logAction("update_customer", "customer", cid, `Updated customer "${fullName}"`)
      );
      await batch.commit();
      invalidate();
      return { customer_id: cid, full_name: fullName, phone_number: phone, status };
    }
  ),

  deleteCustomer: guarded(async (customerId: string | number) => {
    const cid = Number(customerId);
    if (!Number.isInteger(cid) || cid <= 0) fail(400, "Invalid customer id");
    const existing = await getRow("customers", cid);
    if (!existing) fail(404, "Customer not found");

    const [keys, subs, payments] = await Promise.all([
      queryRows("accessKeys", "customerId", cid),
      queryRows("subscriptions", "customerId", cid),
      queryRows("payments", "customerId", cid),
    ]);
    if (keys.some((k) => !k.revokedAt)) {
      fail(409, "Revoke or delete this customer's active access key first before deleting.");
    }

    const batch = writeBatch(db);
    batch.delete(doc(db, "customers", String(cid)));
    for (const s of subs) batch.delete(doc(db, "subscriptions", String(s.id)));
    for (const p of payments) batch.delete(doc(db, "payments", String(p.id)));
    for (const k of keys) batch.delete(doc(db, "accessKeys", String(k.id)));
    batch.set(
      doc(collection(db, "adminLogs")),
      logAction("delete_customer", "customer", cid, `Deleted customer "${existing.fullName}"`)
    );
    await batch.commit();
    invalidate();
    return { customer_id: cid };
  }),

  /* ---------- subscriptions ---------- */

  getSubscriptions: guarded(async () => {
    const [customers, subs, plans] = await Promise.all([
      listDocs("customers"),
      listDocs("subscriptions"),
      listDocs("plans"),
    ]);
    await refreshSubscriptionStatuses(subs);

    return [...subs]
      .sort((a, b) => Date.parse(b.expiryDate) - Date.parse(a.expiryDate) || b.id - a.id)
      .map((s) => ({
        id: s.id,
        customer: customers.find((c) => c.id === s.customerId)?.fullName ?? "Unknown Customer",
        plan: plans.find((p) => p.id === s.planId)?.name ?? "Unknown Plan",
        planId: Number(s.planId),
        startDate: dateOrBlank(s.startDate),
        expiryDate: dateOrBlank(s.expiryDate),
        status: subscriptionStatus(s),
        rawStatus: String(s.status || "pending").toLowerCase(),
      }));
  }),

  updateSubscription: guarded(
    async (
      id: string | number,
      data: { plan_id: number; startDate: string; expiryDate: string; status: string }
    ) => {
      const sid = Number(id);
      if (!Number.isInteger(sid) || sid <= 0) fail(400, "Invalid subscription id");
      const existing = await getRow("subscriptions", sid);
      if (!existing) fail(404, "Subscription not found");

      const planId = Number(data?.plan_id);
      if (!Number.isInteger(planId) || planId <= 0) fail(400, "Please select a valid plan");
      const plan = await getRow("plans", planId);
      if (!plan) fail(404, "Plan not found");

      const startMs = Date.parse(String(data?.startDate || ""));
      const expiryMs = Date.parse(String(data?.expiryDate || ""));
      if (Number.isNaN(startMs) || Number.isNaN(expiryMs)) {
        fail(400, "Valid start date and expiry date are required");
      }
      const allowedStatuses = ["active", "pending", "expired", "canceled"];
      const status = String(data?.status || "").toLowerCase();
      if (!allowedStatuses.includes(status)) fail(400, "Invalid subscription status");

      const batch = writeBatch(db);
      batch.update(doc(db, "subscriptions", String(sid)), {
        planId,
        startDate: new Date(`${data.startDate}T00:00:00`).toISOString(),
        expiryDate: new Date(`${data.expiryDate}T23:59:59`).toISOString(),
        status,
        updatedAt: nowIso(),
      });
      batch.set(
        doc(collection(db, "adminLogs")),
        logAction("update_subscription", "subscription", sid, `Plan ${plan.name}, status ${status}`)
      );
      await batch.commit();
      invalidate();
      return { id: sid };
    }
  ),

  deleteSubscription: guarded(async (id: string | number) => {
    const sid = Number(id);
    if (!Number.isInteger(sid) || sid <= 0) fail(400, "Invalid subscription id");
    const existing = await getRow("subscriptions", sid);
    if (!existing) fail(404, "Subscription not found");

    const keys = await queryRows("accessKeys", "subscriptionId", sid);
    if (keys.some((k) => !k.revokedAt)) {
      fail(409, "Revoke or delete the active access key for this subscription first.");
    }

    const batch = writeBatch(db);
    batch.delete(doc(db, "subscriptions", String(sid)));
    batch.set(
      doc(collection(db, "adminLogs")),
      logAction("delete_subscription", "subscription", sid, `Deleted subscription #${sid}`)
    );
    await batch.commit();
    invalidate();
    return { id: sid };
  }),

  /* ---------- plans ---------- */

  getPlans: guarded(async () => {
    const plans = await listDocs("plans");
    return [...plans]
      .sort((a, b) => a.id - b.id)
      .map((p) => ({
        id: p.id,
        name: String(p.name),
        price: Number(p.price),
        duration: Number(p.duration),
        dataLimit: Number(p.dataLimit || 0), // 0 = unlimited
      }));
  }),

  createPlan: guarded(async (data: { name: string; price: number; duration: number; dataLimit: number }) => {
    const parsed = parsePlanInput(data);

    const id = await runTransaction(db, async (tx) => {
      const ids = await allocate(tx, ["plans"]);
      tx.set(doc(db, "plans", String(ids.plans)), { ...parsed, createdAt: nowIso() });
      return ids.plans;
    });
    invalidate();
    return { id, ...parsed };
  }),

  updatePlan: guarded(
    async (id: string | number, data: { name: string; price: number; duration: number; dataLimit: number }) => {
      const pid = Number(id);
      if (!Number.isInteger(pid) || pid <= 0) fail(400, "Invalid plan id");
      const existing = await getRow("plans", pid);
      if (!existing) fail(404, "Plan not found");

      const parsed = parsePlanInput(data);
      const batch = writeBatch(db);
      batch.update(doc(db, "plans", String(pid)), { ...parsed, updatedAt: nowIso() });
      batch.set(
        doc(collection(db, "adminLogs")),
        logAction("update_plan", "plan", pid, `Updated plan "${parsed.name}"`)
      );
      await batch.commit();
      invalidate();
      return { id: pid, ...parsed };
    }
  ),

  deletePlan: guarded(async (id: string | number) => {
    const pid = Number(id);
    if (!Number.isInteger(pid) || pid <= 0) fail(400, "Invalid plan id");
    const existing = await getRow("plans", pid);
    if (!existing) fail(404, "Plan not found");

    const [subs, payments] = await Promise.all([
      queryRows("subscriptions", "planId", pid),
      queryRows("payments", "planId", pid),
    ]);
    if (subs.length > 0 || payments.length > 0) {
      fail(409, "Cannot delete this plan because existing subscriptions or payments reference it.");
    }

    const batch = writeBatch(db);
    batch.delete(doc(db, "plans", String(pid)));
    batch.set(
      doc(collection(db, "adminLogs")),
      logAction("delete_plan", "plan", pid, `Deleted plan "${existing.name}"`)
    );
    await batch.commit();
    invalidate();
    return { id: pid };
  }),

  /* ---------- payments ---------- */

  getPayments: guarded(async () => {
    const [payments, customers, plans, subs] = await Promise.all([
      listDocs("payments"),
      listDocs("customers"),
      listDocs("plans"),
      listDocs("subscriptions"),
    ]);
    const label: Record<string, string> = {
      pending: "Pending",
      processing: "Pending",
      verified: "Confirmed",
      failed: "Failed",
      refunded: "Refunded",
    };
    return [...payments]
      .sort((a, b) => b.id - a.id)
      .map((p) => {
        const planId = p.planId ?? subs.find((s) => s.id === p.subscriptionId)?.planId;
        return {
          id: p.id,
          customer: customers.find((c) => c.id === p.customerId)?.fullName ?? "Unknown Customer",
          plan: plans.find((x) => x.id === planId)?.name ?? null,
          planId: planId != null ? Number(planId) : null,
          type: p.type as string,
          amount: Number(p.amount),
          method: String(p.method),
          date: dateOrBlank(p.createdAt),
          status: label[p.status] ?? titleCase(p.status),
          rawStatus: String(p.status || "pending").toLowerCase(),
        };
      });
  }),

  updatePayment: guarded(
    async (
      id: string | number,
      data: { plan_id?: number | null; amount: number; method: string; type: string; status: string }
    ) => {
      const pid = Number(id);
      if (!Number.isInteger(pid) || pid <= 0) fail(400, "Invalid payment id");
      const existing = await getRow("payments", pid);
      if (!existing) fail(404, "Payment not found");

      const amount = Number(data?.amount);
      const method = String(data?.method || "").trim();
      const type = String(data?.type || "New").trim();
      const status = String(data?.status || "").toLowerCase();
      if (!Number.isFinite(amount) || amount <= 0) fail(400, "Amount must be greater than 0");
      if (!method) fail(400, "Payment method is required");
      if (!["pending", "verified", "failed", "refunded"].includes(status)) {
        fail(400, "Invalid payment status");
      }

      const patch: Record<string, unknown> = { amount, method, type, status, updatedAt: nowIso() };
      if (data?.plan_id != null && Number.isInteger(Number(data.plan_id)) && Number(data.plan_id) > 0) {
        patch.planId = Number(data.plan_id);
      }

      const batch = writeBatch(db);
      batch.update(doc(db, "payments", String(pid)), patch);
      batch.set(
        doc(collection(db, "adminLogs")),
        logAction("update_payment", "payment", pid, `Amount ${amount} MMK, method ${method}, status ${status}`)
      );
      await batch.commit();
      invalidate();
      return { id: pid };
    }
  ),

  deletePayment: guarded(async (id: string | number) => {
    const pid = Number(id);
    if (!Number.isInteger(pid) || pid <= 0) fail(400, "Invalid payment id");
    const existing = await getRow("payments", pid);
    if (!existing) fail(404, "Payment not found");

    const batch = writeBatch(db);
    batch.delete(doc(db, "payments", String(pid)));
    batch.set(
      doc(collection(db, "adminLogs")),
      logAction("delete_payment", "payment", pid, `Deleted payment #${pid} (${existing.amount} MMK)`)
    );
    await batch.commit();
    invalidate();
    return { id: pid };
  }),

  // Confirming a payment creates the Outline key (new customer) or extends it (renewal).
  //
  // Order matters because Outline cannot take part in a database transaction:
  //   1. claim the payment (pending -> processing) so a second admin cannot confirm it at the same time
  //   2. talk to Outline
  //   3. write everything to Firestore in one atomic batch
  // If anything fails, the payment goes back to pending and a key created in step 2 is deleted again.
  confirmPayment: guarded(async (paymentId: string | number) => {
    const pid = Number(paymentId);
    if (!Number.isInteger(pid)) fail(400, "Invalid payment id");
    const payRef = doc(db, "payments", String(pid));

    // ---- 1. claim ----
    const payment = await runTransaction(db, async (tx) => {
      const snap = await tx.get(payRef);
      if (!snap.exists()) fail(404, "Payment not found");
      const p = snap.data();
      const staleClaim = p.status === "processing" && Date.now() - Date.parse(p.claimedAt || 0) > 2 * 60 * 1000;
      if (p.status !== "pending" && !staleClaim) {
        fail(
          409,
          p.status === "processing" ? "Someone else is confirming this payment right now" : `Payment is already ${p.status}`
        );
      }
      tx.update(payRef, { status: "processing", claimedAt: nowIso() });
      return { ...p, id: pid } as Row;
    });

    let createdKey: { id: string; deleteKey: (id: string) => Promise<void> } | null = null;
    try {
      if (!payment.subscriptionId) fail(409, "Payment is not linked to a subscription");

      // ---- 2. gather what we need and talk to Outline ----
      const sub = await getRow("subscriptions", payment.subscriptionId);
      if (!sub) fail(409, "Subscription no longer exists");
      const customer = await getRow("customers", sub.customerId);
      if (!customer) fail(409, "Customer no longer exists");
      const plan = await getRow("plans", payment.planId ?? sub.planId);
      if (!plan) fail(409, "Plan no longer exists");
      const planBytes = Number(plan.dataLimit || 0) > 0 ? Math.round(Number(plan.dataLimit) * GB) : null; // null = unlimited

      const existing = latestBy((await queryRows("accessKeys", "subscriptionId", sub.id)).filter((k) => !k.revokedAt));

      // Renewals stay on the key's server; new keys go on the server chosen for the customer.
      let serverId: number | null = existing?.serverId ?? sub.serverId ?? null;
      if (serverId == null) {
        serverId = (await listDocs("servers", true)).filter((s) => s.active !== false).sort((a, b) => a.id - b.id)[0]?.id ?? null;
      }
      const server = serverId != null ? await getRow("servers", serverId) : null;
      if (!server) fail(409, "No Outline server is available. Add one in Settings.");
      const outline = clientFor(server);

      const now = new Date();
      let accessUrl: string;
      let outlineKeyId: string;
      let startDate: string;
      let expiryDate: Date;
      let usedBytes = 0;
      let newKeyDocId: number | null = null;
      let publicToken = existing?.publicToken ? String(existing.publicToken) : randomPublicToken();

      if (existing) {
        // RENEWAL: same key. Outline usage is cumulative, so new limit = usage so far + plan allowance.
        outlineKeyId = String(existing.outlineKeyId);
        accessUrl = String(existing.accessUrl);
        usedBytes = await outline.getUsageBytes(outlineKeyId, { fresh: true });
        if (planBytes == null) await outline.removeDataLimit(outlineKeyId);
        else await outline.setDataLimit(outlineKeyId, usedBytes + planBytes);

        // If still running, add time on top of the current expiry; otherwise start from now.
        const base = sub.expiryDate && new Date(sub.expiryDate) > now ? new Date(sub.expiryDate) : now;
        startDate = sub.startDate;
        expiryDate = new Date(base.getTime() + Number(plan.duration) * DAY_MS);
      } else {
        // NEW (or the old key was revoked): create a fresh key.
        const key = await outline.createKey(`${customer.fullName} #${customer.id}`);
        createdKey = { id: key.id, deleteKey: outline.deleteKey };
        outlineKeyId = key.id;
        accessUrl = key.accessUrl;
        if (planBytes != null) await outline.setDataLimit(outlineKeyId, planBytes);

        newKeyDocId = await runTransaction(db, async (tx) => (await allocate(tx, ["accessKeys"])).accessKeys);
        startDate = now.toISOString();
        expiryDate = new Date(now.getTime() + Number(plan.duration) * DAY_MS);
      }

      // ---- 3. save everything atomically ----
      const batch = writeBatch(db);
      if (existing) {
        // Count only traffic from this point on, for every renewal (including the same plan again).
        batch.update(doc(db, "accessKeys", String(existing.id)), {
          usageBaselineBytes: usedBytes,
          publicToken,
        });
      } else {
        batch.set(doc(db, "accessKeys", String(newKeyDocId)), {
          subscriptionId: sub.id,
          customerId: customer.id,
          serverId: server.id,
          outlineKeyId,
          keyName: `${customer.fullName} #${customer.id}`.slice(0, 120),
          accessUrl,
          usageBaselineBytes: 0,
          publicToken,
          revokedAt: null,
          createdAt: now.toISOString(),
        });
      }
      batch.update(doc(db, "subscriptions", String(sub.id)), {
        planId: plan.id,
        startDate,
        expiryDate: expiryDate.toISOString(),
        status: "active",
        serverId: server.id,
      });
      batch.update(payRef, { status: "verified", confirmedAt: nowIso(), planId: plan.id });
      batch.update(doc(db, "customers", String(customer.id)), { status: "Active" });
      batch.set(
        doc(collection(db, "adminLogs")),
        logAction("confirm_payment", "payment", pid, `${payment.type} for customer ${customer.id}, plan ${plan.name}`)
      );
      await batch.commit();
      invalidate();

      // access_url is what you deliver to a new customer. Renewals keep the same key.
      return {
        payment_id: pid,
        type: payment.type as string,
        customer_id: customer.id,
        customer: String(customer.fullName),
        outline_key_id: outlineKeyId,
        access_url: accessUrl,
        public_token: publicToken,
        expires_at: expiryDate.toISOString(),
        server_id: server.id,
        server: String(server.name),
        simulated: false,
      };
    } catch (e) {
      // Put the payment back so it can be confirmed again, and remove an orphaned Outline key.
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(payRef);
        if (snap.exists() && snap.data().status === "processing") tx.update(payRef, { status: "pending" });
      }).catch(() => {});
      if (createdKey) {
        await createdKey
          .deleteKey(createdKey.id)
          .catch((err) => console.error("Failed to clean up Outline key", createdKey?.id, err));
      }
      invalidate();
      throw e;
    }
  }),

  /* ---------- access keys ---------- */

  getKeys: guarded(async () => {
    const [keys, subs, customers, plans, servers] = await Promise.all([
      listDocs("accessKeys"),
      listDocs("subscriptions"),
      listDocs("customers"),
      listDocs("plans"),
      listDocs("servers"),
    ]);
    const usage = await usageByServer(
      keys.map((k) => k.serverId as number).filter((id) => id != null),
      servers
    );

    return [...keys]
      .sort((a, b) => b.id - a.id)
      .map((k) => {
        const sub = subs.find((s) => s.id === k.subscriptionId);
        const customer = customers.find((c) => c.id === (k.customerId ?? sub?.customerId));
        const plan = plans.find((p) => p.id === sub?.planId);
        const u = summarizeUsage(usage[k.serverId], k.outlineKeyId, k.usageBaselineBytes);
        return {
          id: k.id,
          customer: (customer?.fullName ?? "Unknown Customer") as string,
          keyName: (k.keyName ?? null) as string | null,
          outlineKeyId: String(k.outlineKeyId),
          accessUrl: k.accessUrl as string,
          publicToken: (k.publicToken ?? null) as string | null,
          serverId: k.serverId as number,
          startDate: sub ? fmtDate(sub.startDate) : null,
          expiryDate: sub ? fmtDate(sub.expiryDate) : null,
          server: (servers.find((s) => s.id === k.serverId)?.name ?? null) as string | null,
          // Prefer the limit actually set on the Outline key; fall back to the plan's limit.
          dataLimitGB: u.limit_gb ?? Number(plan?.dataLimit || 0),
          usedGB: u.used_gb,
          remainingGB: u.remaining_gb,
          status: k.revokedAt ? "Revoked" : "Active",
        };
      });
  }),

  ensureUsageLink: guarded(async (keyId: string | number) => {
    const id = Number(keyId);
    if (!Number.isInteger(id) || id <= 0) fail(400, "Invalid key id");
    const key = await getRow("accessKeys", id);
    if (!key) fail(404, "Key not found");
    if (key.revokedAt) fail(409, "Cannot create a usage link for a revoked key");

    const publicToken = String(key.publicToken || randomPublicToken());
    if (!key.publicToken) {
      await runTransaction(db, async (tx) => {
        tx.update(doc(db, "accessKeys", String(id)), { publicToken });
      });
      invalidate();
    }
    return { publicToken };
  }),

  updateKey: guarded(
    async (keyId: string | number, data: { keyName?: string; dataLimitGB?: number }) => {
      const id = Number(keyId);
      if (!Number.isInteger(id) || id <= 0) fail(400, "Invalid key id");
      const key = await getRow("accessKeys", id);
      if (!key) fail(404, "Key not found");
      if (key.revokedAt) fail(409, "Cannot edit a revoked key");

      const keyName = data.keyName !== undefined ? String(data.keyName).trim() : undefined;
      if (keyName !== undefined && !keyName) fail(400, "Key name cannot be empty");

      const limitGB = data.dataLimitGB !== undefined ? Number(data.dataLimitGB) : undefined;
      if (limitGB !== undefined && (!Number.isFinite(limitGB) || limitGB < 0)) {
        fail(400, "Data limit must be 0 (unlimited) or a positive number of GB");
      }

      const server = await getRow("servers", key.serverId);
      if (!server) fail(409, "This key's server no longer exists");
      const outline = clientFor(server);

      if (keyName !== undefined) {
        await outline.renameKey(String(key.outlineKeyId), keyName.slice(0, 120));
      }
      if (limitGB !== undefined) {
        if (limitGB === 0) {
          await outline.removeDataLimit(String(key.outlineKeyId));
        } else {
          const base = Number(key.usageBaselineBytes) || 0;
          await outline.setDataLimit(String(key.outlineKeyId), base + Math.round(limitGB * GB));
        }
      }

      const batch = writeBatch(db);
      if (keyName !== undefined) {
        batch.update(doc(db, "accessKeys", String(id)), {
          keyName: keyName.slice(0, 120),
          updatedAt: nowIso(),
        });
      }
      batch.set(
        doc(collection(db, "adminLogs")),
        logAction(
          "update_access_key",
          "access_key",
          id,
          `Updated Outline key ${key.outlineKeyId}`
        )
      );
      await batch.commit();
      invalidate();
      return { id };
    }
  ),

  deleteKey: guarded(async (keyId: string | number) => {
    const id = Number(keyId);
    if (!Number.isInteger(id) || id <= 0) fail(400, "Invalid key id");
    const key = await getRow("accessKeys", id);
    if (!key) fail(404, "Key not found");

    if (!key.revokedAt) {
      const server = await getRow("servers", key.serverId);
      if (server) {
        try {
          await clientFor(server).deleteKey(String(key.outlineKeyId));
        } catch (e) {
          if (!(e instanceof OutlineError && e.status === 404)) throw e;
        }
      }
    }

    const batch = writeBatch(db);
    batch.delete(doc(db, "accessKeys", String(id)));
    if (!key.revokedAt && key.subscriptionId != null) {
      batch.update(doc(db, "subscriptions", String(key.subscriptionId)), { status: "canceled" });
    }
    if (!key.revokedAt && key.customerId != null) {
      batch.update(doc(db, "customers", String(key.customerId)), { status: "Inactive" });
    }
    batch.set(
      doc(collection(db, "adminLogs")),
      logAction("delete_access_key", "access_key", id, `Deleted Outline key ${key.outlineKeyId}`)
    );
    await batch.commit();
    invalidate();
    return { id };
  }),

  revokeKey: guarded(async (keyId: string | number) => {
    const id = Number(keyId);
    if (!Number.isInteger(id)) fail(400, "Invalid key id");

    const key = await getRow("accessKeys", id);
    if (!key) fail(404, "Key not found");
    if (key.revokedAt) fail(409, "Key is already revoked");

    // Remove it from the Outline server first. If that fails, nothing changes in Firestore.
    // A 404 from Outline means the key is already gone, which is fine.
    const server = await getRow("servers", key.serverId);
    if (!server) fail(409, "This key's server no longer exists");
    try {
      await clientFor(server).deleteKey(String(key.outlineKeyId));
    } catch (e) {
      if (!(e instanceof OutlineError && e.status === 404)) throw e;
    }

    const batch = writeBatch(db);
    batch.update(doc(db, "accessKeys", String(id)), { revokedAt: nowIso() });
    if (key.subscriptionId != null) batch.update(doc(db, "subscriptions", String(key.subscriptionId)), { status: "canceled" });
    if (key.customerId != null) batch.update(doc(db, "customers", String(key.customerId)), { status: "Inactive" });
    batch.set(doc(collection(db, "adminLogs")), logAction("revoke_key", "access_key", id, `Outline key ${key.outlineKeyId}`));
    await batch.commit();
    invalidate();
    return { id, status: "Revoked" };
  }),

  // Every key that exists on the Outline servers (including ones made in Outline Manager), with
  // usage, estimated peak devices and last-seen. `days` is the period used for the device estimate.
  getOutlineKeys: guarded(async (days: number = 30) => {
    const period = Math.min(90, Math.max(1, Math.floor(Number(days)) || 30));
    const [servers, keys, subs, customers, plans] = await Promise.all([
      listDocs("servers"),
      listDocs("accessKeys"),
      listDocs("subscriptions"),
      listDocs("customers"),
      listDocs("plans"),
    ]);

    type Linked = { key: Row; sub?: Row; customer?: Row; plan?: Row };

    const perServer = await Promise.all(
      [...servers]
        .sort((a, b) => a.id - b.id)
        .map(async (sv) => {
          const linked = new Map<string, Linked>();
          for (const k of keys.filter((x) => x.serverId === sv.id && !x.revokedAt)) {
            const sub = subs.find((s) => s.id === k.subscriptionId);
            linked.set(String(k.outlineKeyId), {
              key: k,
              sub,
              customer: customers.find((c) => c.id === (k.customerId ?? sub?.customerId)),
              plan: plans.find((p) => p.id === sub?.planId),
            });
          }

          let usage: KeyUsageMap | null = null; // null = could not ask this server
          let connections: ConnectionMap | null = null; // null = device info not available
          try {
            const client = clientFor(sv);
            const [u, c] = await Promise.allSettled([client.getKeyUsageMap(), client.getConnectionMap(period)]);
            if (u.status === "fulfilled") usage = u.value;
            else console.error(`Outline keys lookup failed for server #${sv.id}:`, u.reason?.message);
            if (c.status === "fulfilled") connections = c.value;
            else console.error(`Device info unavailable for server #${sv.id}:`, c.reason?.message);
          } catch (e) {
            console.error(`Outline server #${sv.id} unreachable:`, e);
          }

          const build = (keyId: string, name: string | null, l: Linked | undefined, forced?: string | null) => {
            const u = usage?.[keyId];
            const conn = connections ? connections[keyId] : undefined;
            const s = u
              ? summarizeUsage({ [keyId]: u }, keyId, l?.key.usageBaselineBytes)
              : { used_gb: null, limit_gb: null, remaining_gb: null };
            return {
              serverId: sv.id,
              server: String(sv.name),
              outlineKeyId: keyId,
              name, // the name shown in Outline Manager
              customer: (l?.customer?.fullName ?? null) as string | null,
              linked: Boolean(l),
              plan: (l?.plan?.name ?? null) as string | null,
              startDate: l?.sub ? fmtDate(l.sub.startDate) : null,
              expiryDate: l?.sub ? fmtDate(l.sub.expiryDate) : null,
              status: forced || (l?.sub ? subscriptionStatus(l.sub) : "Unlinked"),
              ...s,
              // null = Outline could not tell us; 0 = no traffic in the period
              devices: connections ? (conn && conn.peakDevices != null ? conn.peakDevices : 0) : null,
              devicesAt: conn?.peakDevicesAt ?? null,
              lastSeen: conn?.lastSeen ?? null,
            };
          };

          const rows: ReturnType<typeof build>[] = [];
          const seen = new Set<string>();
          for (const [keyId, k] of Object.entries(usage || {})) {
            seen.add(keyId);
            rows.push(build(keyId, k.name, linked.get(keyId)));
          }
          for (const [keyId, l] of linked) {
            if (seen.has(keyId)) continue;
            // Outline answered but has no such key: it was deleted outside the dashboard.
            rows.push(build(keyId, null, l, usage ? "Missing" : null));
          }
          return rows;
        })
    );

    return perServer
      .flat()
      .sort((a, b) => a.serverId - b.serverId || a.outlineKeyId.localeCompare(b.outlineKeyId, undefined, { numeric: true }));
  }),

  /* ---------- servers ---------- */

  getServers: guarded(async (stats: boolean = true) => loadServers(stats)),

  createServer: guarded(
    async (data: { name: string; apiUrl: string; purchasedGB: number | null; resetDay: number | null }) => {
      const name = String(data?.name || "").trim();
      const apiUrl = cleanApiUrl(String(data?.apiUrl || ""));
      if (!name) fail(400, "Server name is required");
      if (!isValidApiUrl(apiUrl)) fail(400, "Management API URL must look like https://IP:PORT/SECRET");
      const gb = parseOptionalNumber(data.purchasedGB, { min: 0 });
      const day = parseOptionalNumber(data.resetDay, { min: 1, max: 31, integer: true });
      if (Number.isNaN(gb)) fail(400, "Purchased data must be a number of GB (0 or more)");
      if (Number.isNaN(day)) fail(400, "Reset day must be a whole number from 1 to 31");

      // Make sure we can really reach it before saving.
      try {
        await getOutlineClient(apiUrl).getServerInfo();
      } catch (e) {
        fail(400, `Could not connect to that Outline server: ${e instanceof Error ? e.message : e}`);
      }

      const id = await runTransaction(db, async (tx) => {
        const ids = await allocate(tx, ["servers"]);
        tx.set(doc(db, "servers", String(ids.servers)), {
          name,
          apiUrl,
          active: true,
          purchasedGB: gb,
          resetDay: day,
          createdAt: nowIso(),
        });
        return ids.servers;
      });
      invalidate();
      return { id, name, host: hostOf(apiUrl), active: true };
    }
  ),

  // Name, purchased data, reset day and enabled/disabled can change freely. The connection URL can
  // be replaced too: it is tested first and saved only if it works.
  updateServer: guarded(
    async (
      id: number,
      data: { name?: string; purchasedGB?: number | null; resetDay?: number | null; active?: boolean; apiUrl?: string }
    ) => {
      const server = await getRow("servers", id);
      if (!server) fail(404, "Server not found");

      const patch: Record<string, unknown> = {};
      if (data.name !== undefined) {
        const n = String(data.name).trim();
        if (!n) fail(400, "Server name cannot be empty");
        patch.name = n;
      }
      if (data.purchasedGB !== undefined) {
        const gb = parseOptionalNumber(data.purchasedGB, { min: 0 });
        if (Number.isNaN(gb)) fail(400, "Purchased data must be a number of GB (0 or more)");
        patch.purchasedGB = gb;
      }
      if (data.resetDay !== undefined) {
        const d = parseOptionalNumber(data.resetDay, { min: 1, max: 31, integer: true });
        if (Number.isNaN(d)) fail(400, "Reset day must be a whole number from 1 to 31");
        patch.resetDay = d;
      }
      if (data.active !== undefined) patch.active = Boolean(data.active);

      const newUrl = data.apiUrl && data.apiUrl.trim() ? cleanApiUrl(data.apiUrl) : null;
      if (newUrl) {
        if (!isValidApiUrl(newUrl)) fail(400, "Management API URL must look like https://IP:PORT/SECRET");
        try {
          await getOutlineClient(newUrl).getServerInfo();
        } catch (e) {
          fail(400, `Could not connect with those details: ${e instanceof Error ? e.message : e}`);
        }
        patch.apiUrl = newUrl;
      }

      if (!Object.keys(patch).length) fail(400, "Nothing to update");

      const batch = writeBatch(db);
      batch.update(doc(db, "servers", String(id)), patch);
      await batch.commit();
      invalidate();
      return { id };
    }
  ),

  /* ---------- monitoring and settings ---------- */

  // The old backend reported the Node host's CPU/memory. Without a backend there is no host to
  // measure, so this reports what the Outline servers themselves say.
  getServerMonitoring: guarded(async () => {
    const servers = await loadServers(true);
    const active = servers.filter((s) => s.active);
    const online = active.filter((s) => s.status === "Online").length;
    const used = active.reduce((sum, s) => sum + (s.usedGB ?? 0), 0);
    const known = active.filter((s) => s.remainingGB != null);
    const remaining = known.reduce((sum, s) => sum + (s.remainingGB ?? 0), 0);

    return {
      serversOnline: `${online} / ${active.length}`,
      activeKeys: String(active.reduce((sum, s) => sum + s.activeKeys, 0)),
      dataUsed: active.some((s) => s.usedGB != null) ? `${Math.round(used * 100) / 100} GB` : "—",
      dataRemaining: known.length ? `${Math.round(remaining * 100) / 100} GB` : "—",
      vpnService:
        active.length === 0
          ? "No server added"
          : online === active.length
          ? "All servers online"
          : online === 0
          ? "Servers unreachable"
          : "Partly online",
      lastChecked: new Date().toLocaleTimeString(),
      unreachableServers: active.filter((s) => s.status === "Unreachable"),
    };
  }),

  getSettings: guarded(async () => {
    const servers = await listDocs("servers");
    return {
      outlineServer: { configured: servers.some((s) => s.active !== false) },
      adminAccount: { email: auth.currentUser?.email ?? "" },
    };
  }),
};
