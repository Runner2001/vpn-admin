import {
  CustomerDomainError,
  type CreateCustomerInput,
  type CustomerPaymentInput,
  type UpdateCustomerInput,
  type ValidatedCreateCustomerData,
  type ValidatedCustomerPayment,
  type ValidatedUpdateCustomerData,
} from "./entities.ts";

/**
 * Parses and validates a customer ID as a positive integer.
 */
export function parseCustomerId(customerId: string | number): number {
  const cid = Number(customerId);
  if (!Number.isInteger(cid) || cid <= 0) {
    throw new CustomerDomainError(400, "Invalid customer id");
  }
  return cid;
}

/**
 * Validates and normalizes customer edit input.
 * Preserves the legacy status normalization (anything other than `"Active"`
 * becomes `"Inactive"`).
 */
export function validateUpdateCustomerInput(
  data: Partial<UpdateCustomerInput> | null | undefined
): ValidatedUpdateCustomerData {
  const fullName = String(data?.full_name || "").trim();
  const phoneNumber = String(data?.phone_number || "").trim();
  const status = data?.status === "Active" ? "Active" : "Inactive";

  if (!fullName || !phoneNumber) {
    throw new CustomerDomainError(400, "Full name and phone number are required");
  }

  return { fullName, phoneNumber, status };
}

/**
 * Validates payment input fields used when creating or renewing a customer.
 */
export function validateCustomerPaymentInput(
  body: Partial<CustomerPaymentInput> | null | undefined
): ValidatedCustomerPayment {
  const plan_id = Number(body?.plan_id);
  const amount = Number(body?.amount);
  const method = String(body?.method || "").trim();

  if (!Number.isInteger(plan_id) || plan_id <= 0) {
    throw new CustomerDomainError(400, "Please select a plan");
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new CustomerDomainError(400, "Payment amount must be greater than 0");
  }
  if (!method) {
    throw new CustomerDomainError(400, "Payment method is required");
  }
  return { plan_id, amount, method };
}

/**
 * Validates and normalizes input for creating a new customer + pending
 * subscription + pending payment.
 */
export function validateCreateCustomerInput(
  input: Partial<CreateCustomerInput> | null | undefined
): ValidatedCreateCustomerData {
  const fullName = String(input?.full_name || "").trim();
  const phoneNumber = String(input?.phone_number || "").trim();
  if (!fullName || !phoneNumber) {
    throw new CustomerDomainError(400, "Full name and phone number are required");
  }
  const payment = validateCustomerPaymentInput(input);
  const serverId = Number(input?.server_id);
  if (!Number.isInteger(serverId) || serverId <= 0) {
    throw new CustomerDomainError(400, "Please select a server");
  }
  return { fullName, phoneNumber, serverId, payment };
}

/**
 * Filters customers by case-insensitive substring across id, name, phone,
 * and status. Empty/whitespace search returns all items.
 */
export function filterCustomersBySearch<
  T extends {
    customer_id: number | string;
    full_name: string;
    phone_number: string;
    status: string;
  },
>(customers: readonly T[], search: string): T[] {
  const q = search.trim().toLowerCase();
  if (!q) return [...customers];
  return customers.filter((c) =>
    [c.customer_id, c.full_name, c.phone_number, c.status].some((v) =>
      String(v ?? "").toLowerCase().includes(q)
    )
  );
}

/**
 * Orders customers descending by numeric ID (newest first) without mutating input.
 */
export function sortCustomersByIdDesc<T extends { customer_id: number }>(
  customers: readonly T[]
): T[] {
  return [...customers].sort((a, b) => b.customer_id - a.customer_id);
}

/* ------------------------------------------------------------------ */
/* Table filtering, sorting, and pagination                            */
/* ------------------------------------------------------------------ */

export interface CustomerTableRecord {
  customer_id: number | string;
  full_name: string;
  phone_number: string;
  status: string;
  plan_name?: string | null;
  server_name?: string | null;
  expires_at?: string | null;
}

export interface CustomerFilterConfigEntry {
  key: string;
  getValue: (customer: CustomerTableRecord) => string | null | undefined;
}

/**
 * Configuration for the customer table filter panel. Add a new entry here to
 * make it participate in `filterCustomers`; the page builds its UI controls
 * from this list.
 */
export const CUSTOMER_FILTER_CONFIG = [
  { key: "status", getValue: (customer) => customer.status },
  { key: "plan", getValue: (customer) => customer.plan_name ?? "" },
  { key: "server", getValue: (customer) => customer.server_name ?? "" },
] as const satisfies readonly CustomerFilterConfigEntry[];

export type CustomerFilterKey = (typeof CUSTOMER_FILTER_CONFIG)[number]["key"];

export type CustomerFilters = Partial<Record<CustomerFilterKey, string>>;

export type CustomerSortKey = "name" | "expiry";

export const CUSTOMER_PAGE_SIZE = 10;

function compareCustomerIds(a: { customer_id: number | string }, b: { customer_id: number | string }) {
  return Number(a.customer_id) - Number(b.customer_id);
}

/**
 * Applies the configured filters (empty value means no filter) without mutating input.
 */
export function filterCustomers<T extends CustomerTableRecord>(
  customers: readonly T[],
  filters: Partial<Record<string, string | null | undefined>> = {}
): T[] {
  const activeFilters = CUSTOMER_FILTER_CONFIG.map((definition) => ({
    definition,
    value: String(filters[definition.key] ?? "").trim(),
  })).filter((entry) => entry.value.length > 0);

  if (activeFilters.length === 0) return [...customers];

  return customers.filter((customer) =>
    activeFilters.every(({ definition, value }) =>
      String(definition.getValue(customer) ?? "").trim() === value
    )
  );
}

/**
 * Orders customers by name (case-insensitive) or expiry date (soonest first,
 * missing/invalid dates last) without mutating input.
 */
export function sortCustomers<T extends CustomerTableRecord>(
  customers: readonly T[],
  sort: CustomerSortKey
): T[] {
  const copy = [...customers];

  if (sort === "expiry") {
    const expiryValue = (customer: T) => {
      const raw = customer.expires_at?.trim();
      if (!raw) return Number.POSITIVE_INFINITY;
      const parsed = Date.parse(raw);
      return Number.isNaN(parsed) ? Number.POSITIVE_INFINITY : parsed;
    };

    return copy.sort((a, b) => {
      const diff = expiryValue(a) - expiryValue(b);
      if (diff !== 0) return diff;
      const byName = a.full_name.trim().toLowerCase().localeCompare(b.full_name.trim().toLowerCase());
      return byName !== 0 ? byName : compareCustomerIds(a, b);
    });
  }

  return copy.sort((a, b) => {
    const byName = a.full_name.trim().toLowerCase().localeCompare(b.full_name.trim().toLowerCase());
    return byName !== 0 ? byName : compareCustomerIds(a, b);
  });
}

export interface PaginationResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  from: number;
  to: number;
}

/**
 * Slices read-only table data for a page, clamping out-of-range page numbers
 * so the current page stays valid after rows are deleted.
 */
export function paginateCustomers<T>(
  items: readonly T[],
  page: number,
  pageSize = CUSTOMER_PAGE_SIZE
): PaginationResult<T> {
  const safePageSize = Math.max(1, Math.floor(pageSize) || CUSTOMER_PAGE_SIZE);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const requestedPage = Number.isFinite(page) ? Math.floor(page) : 1;
  const safePage = Math.min(Math.max(1, requestedPage), totalPages);
  const start = (safePage - 1) * safePageSize;

  return {
    items: items.slice(start, start + safePageSize),
    page: safePage,
    pageSize: safePageSize,
    totalItems,
    totalPages,
    from: totalItems === 0 ? 0 : start + 1,
    to: Math.min(totalItems, start + safePageSize),
  };
}

export interface CustomerTableQuery {
  search?: string;
  filters?: CustomerFilters;
  sort?: CustomerSortKey;
  page?: number;
  pageSize?: number;
}

/**
 * Runs the customer table query in the required order:
 * filter/search, then sort, then paginate.
 */
export function queryCustomers<T extends CustomerTableRecord>(
  customers: readonly T[],
  query: CustomerTableQuery = {}
): PaginationResult<T> {
  const filtered = filterCustomers(
    filterCustomersBySearch(customers, query.search ?? ""),
    query.filters ?? {}
  );
  const sorted = sortCustomers(filtered, query.sort ?? "name");
  return paginateCustomers(sorted, query.page ?? 1, query.pageSize ?? CUSTOMER_PAGE_SIZE);
}
