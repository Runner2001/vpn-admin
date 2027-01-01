import {
  SubscriptionDomainError,
  type SubscriptionRecord,
  type SubscriptionStatusValue,
  type UpdateSubscriptionInput,
  type ValidatedUpdateSubscriptionData,
} from "./entities.ts";

const DAY_MS = 24 * 60 * 60 * 1000;
const ALLOWED_STATUSES: readonly SubscriptionStatusValue[] = [
  "active",
  "pending",
  "expired",
  "canceled",
];

function titleCase(value: string): string {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : "";
}

/**
 * Parses and validates a subscription ID as a positive integer.
 */
export function parseSubscriptionId(id: string | number): number {
  const sid = Number(id);
  if (!Number.isInteger(sid) || sid <= 0) {
    throw new SubscriptionDomainError(400, "Invalid subscription id");
  }
  return sid;
}

/**
 * Computes the display badge label for a subscription without mutating stored status.
 */
export function deriveSubscriptionStatus(
  status: string | null | undefined,
  expiryDateIso: string | null | undefined,
  nowMs = Date.now()
): string {
  const st = String(status || "").toLowerCase();
  if (st === "active") {
    const left = Date.parse(String(expiryDateIso || "")) - nowMs;
    if (left < 0) return "Expired";
    return left <= 7 * DAY_MS ? "Expiring Soon" : "Active";
  }
  if (st === "canceled") return "Revoked";
  return titleCase(st);
}

/**
 * Returns IDs of subscriptions in `active` or `pending` state whose expiry has passed.
 */
export function findStaleSubscriptionIds(
  subs: readonly Pick<SubscriptionRecord, "id" | "status" | "expiryDate">[],
  nowMs = Date.now()
): number[] {
  return subs
    .filter(
      (s) =>
        ["active", "pending"].includes(String(s.status)) &&
        Date.parse(String(s.expiryDate || "")) < nowMs
    )
    .map((s) => s.id);
}

/**
 * Orders subscriptions by expiry date descending, breaking ties by numeric id descending.
 */
export function sortSubscriptionsByExpiryDesc<T extends { id: number; expiryDate: string }>(
  subs: readonly T[]
): T[] {
  return [...subs].sort(
    (a, b) => Date.parse(b.expiryDate) - Date.parse(a.expiryDate) || b.id - a.id
  );
}

/**
 * Validates subscription update input and produces normalized ISO timestamps.
 */
export function validateUpdateSubscriptionInput(
  data: Partial<UpdateSubscriptionInput> | null | undefined
): ValidatedUpdateSubscriptionData {
  const planId = Number(data?.plan_id);
  if (!Number.isInteger(planId) || planId <= 0) {
    throw new SubscriptionDomainError(400, "Please select a valid plan");
  }

  const startRaw = String(data?.startDate || "");
  const expiryRaw = String(data?.expiryDate || "");
  const startMs = Date.parse(startRaw);
  const expiryMs = Date.parse(expiryRaw);
  if (Number.isNaN(startMs) || Number.isNaN(expiryMs)) {
    throw new SubscriptionDomainError(400, "Valid start date and expiry date are required");
  }

  const status = String(data?.status || "").toLowerCase() as SubscriptionStatusValue;
  if (!ALLOWED_STATUSES.includes(status)) {
    throw new SubscriptionDomainError(400, "Invalid subscription status");
  }

  return {
    planId,
    startDateIso: new Date(`${startRaw}T00:00:00`).toISOString(),
    expiryDateIso: new Date(`${expiryRaw}T23:59:59`).toISOString(),
    status,
  };
}
