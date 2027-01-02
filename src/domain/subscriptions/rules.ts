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

export interface SubscriptionTableRecord {
  id: string | number;
  customer: string;
  plan: string;
  startDate: string;
  expiryDate: string;
  status: string;
}

interface SubscriptionFilterConfigEntry {
  key: string;
  getValue: (subscription: SubscriptionTableRecord) => string | null | undefined;
}

export const SUBSCRIPTION_FILTER_CONFIG = [
  { key: "status", getValue: (subscription) => subscription.status },
  { key: "plan", getValue: (subscription) => subscription.plan },
] as const satisfies readonly SubscriptionFilterConfigEntry[];

export type SubscriptionFilterKey = (typeof SUBSCRIPTION_FILTER_CONFIG)[number]["key"];
export type SubscriptionFilters = Partial<Record<SubscriptionFilterKey, string>>;
export type SubscriptionTableSortKey = "expiry-desc" | "expiry-asc" | "customer";
export const SUBSCRIPTION_PAGE_SIZE = 10;

export interface SubscriptionPaginationResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  from: number;
  to: number;
}

function compareSubscriptionIds(a: string | number, b: string | number): number {
  const numericDifference = Number(a) - Number(b);
  return Number.isFinite(numericDifference) && numericDifference !== 0
    ? numericDifference
    : String(a).localeCompare(String(b));
}

export function filterSubscriptionsBySearch<T extends SubscriptionTableRecord>(
  subscriptions: readonly T[],
  search: string
): T[] {
  const query = search.trim().toLowerCase();
  if (!query) return [...subscriptions];

  return subscriptions.filter((subscription) =>
    [
      subscription.id,
      subscription.customer,
      subscription.plan,
      subscription.startDate,
      subscription.expiryDate,
      subscription.status,
    ].some((value) => String(value ?? "").toLowerCase().includes(query))
  );
}

export function filterSubscriptions<T extends SubscriptionTableRecord>(
  subscriptions: readonly T[],
  filters: Partial<Record<string, string | null | undefined>> = {}
): T[] {
  const activeFilters = SUBSCRIPTION_FILTER_CONFIG.map((definition) => ({
    definition,
    value: String(filters[definition.key] ?? "").trim(),
  })).filter((entry) => entry.value.length > 0);

  if (activeFilters.length === 0) return [...subscriptions];

  return subscriptions.filter((subscription) =>
    activeFilters.every(
      ({ definition, value }) =>
        String(definition.getValue(subscription) ?? "").trim() === value
    )
  );
}

export function sortSubscriptions<T extends SubscriptionTableRecord>(
  subscriptions: readonly T[],
  sort: SubscriptionTableSortKey
): T[] {
  return [...subscriptions].sort((a, b) => {
    if (sort === "customer") {
      const byCustomer = a.customer.trim().toLowerCase().localeCompare(
        b.customer.trim().toLowerCase()
      );
      return byCustomer || compareSubscriptionIds(a.id, b.id);
    }

    const aExpiry = Date.parse(a.expiryDate);
    const bExpiry = Date.parse(b.expiryDate);
    const aMissing = !Number.isFinite(aExpiry);
    const bMissing = !Number.isFinite(bExpiry);
    if (aMissing !== bMissing) return aMissing ? 1 : -1;

    const byExpiry =
      aMissing || aExpiry === bExpiry
        ? 0
        : sort === "expiry-desc"
          ? bExpiry - aExpiry
          : aExpiry - bExpiry;
    return byExpiry || compareSubscriptionIds(b.id, a.id);
  });
}

export function querySubscriptions<T extends SubscriptionTableRecord>(
  subscriptions: readonly T[],
  query: {
    search?: string;
    filters?: SubscriptionFilters;
    sort?: SubscriptionTableSortKey;
    page?: number;
    pageSize?: number;
  } = {}
): SubscriptionPaginationResult<T> {
  const searched = filterSubscriptionsBySearch(subscriptions, query.search ?? "");
  const filtered = filterSubscriptions(searched, query.filters ?? {});
  const sorted = sortSubscriptions(filtered, query.sort ?? "expiry-desc");
  const pageSize = Math.max(1, Math.floor(query.pageSize ?? SUBSCRIPTION_PAGE_SIZE) || 1);
  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const requestedPage = Number.isFinite(query.page) ? Math.floor(query.page ?? 1) : 1;
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const start = (page - 1) * pageSize;

  return {
    items: sorted.slice(start, start + pageSize),
    page,
    pageSize,
    totalItems,
    totalPages,
    from: totalItems === 0 ? 0 : start + 1,
    to: Math.min(totalItems, start + pageSize),
  };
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
