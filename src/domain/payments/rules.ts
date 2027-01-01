import {
  BYTES_PER_GB,
  DAY_MS,
  PAYMENT_STALE_CLAIM_MS,
  PaymentDomainError,
} from "./entities.ts";

/**
 * Parses and validates a payment ID as an integer.
 * Preserves the legacy `Number.isInteger(pid)` check.
 */
export function parsePaymentId(paymentId: string | number): number {
  const pid = Number(paymentId);
  if (!Number.isInteger(pid)) {
    throw new PaymentDomainError(400, "Invalid payment id");
  }
  return pid;
}

/**
 * Returns true when a `processing` claim is older than the 2-minute timeout.
 */
export function isStalePaymentClaim(
  status: string | null | undefined,
  claimedAtIso: string | number | null | undefined,
  nowMs = Date.now()
): boolean {
  if (status !== "processing") return false;
  const claimedMs = Date.parse(String(claimedAtIso || 0));
  return nowMs - claimedMs > PAYMENT_STALE_CLAIM_MS;
}

/**
 * Converts a plan's GB allowance into bytes (`null` means unlimited).
 */
export function computePlanBytes(dataLimitGb: number | null | undefined): number | null {
  const limit = Number(dataLimitGb || 0);
  return limit > 0 ? Math.round(limit * BYTES_PER_GB) : null;
}

/**
 * Formats the Outline key name (max 120 chars for Firestore storage).
 */
export function buildOutlineKeyName(customerName: string, customerId: number): string {
  return `${customerName} #${customerId}`.slice(0, 120);
}

/**
 * Computes subscription start and expiry dates for either a renewal or a new key.
 */
export function computeSubscriptionDates(input: {
  isRenewal: boolean;
  existingStartDate: string;
  existingExpiryDate?: string | null;
  planDurationDays: number;
  now: Date;
}): { startDate: string; expiryDate: Date } {
  const durationMs = Number(input.planDurationDays) * DAY_MS;
  if (input.isRenewal) {
    const currentExpiry = input.existingExpiryDate ? new Date(input.existingExpiryDate) : null;
    const base = currentExpiry && currentExpiry > input.now ? currentExpiry : input.now;
    return {
      startDate: input.existingStartDate,
      expiryDate: new Date(base.getTime() + durationMs),
    };
  }
  return {
    startDate: input.now.toISOString(),
    expiryDate: new Date(input.now.getTime() + durationMs),
  };
}
