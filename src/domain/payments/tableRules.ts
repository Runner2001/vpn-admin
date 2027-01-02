export interface PaymentTableRecord {
  id: string | number;
  customer: string;
  plan?: string | null;
  type?: string | null;
  amount: number;
  method: string;
  date: string;
  status: string;
}

interface PaymentFilterConfigEntry {
  key: string;
  getValue: (payment: PaymentTableRecord) => string | null | undefined;
}

export const PAYMENT_FILTER_CONFIG = [
  { key: "status", getValue: (payment) => payment.status },
  { key: "method", getValue: (payment) => payment.method },
  { key: "type", getValue: (payment) => payment.type },
] as const satisfies readonly PaymentFilterConfigEntry[];

export type PaymentFilterKey = (typeof PAYMENT_FILTER_CONFIG)[number]["key"];
export type PaymentFilters = Partial<Record<PaymentFilterKey, string>>;
export type PaymentTableSortKey = "id-desc" | "date-desc" | "amount-desc";

export const PAYMENT_PAGE_SIZE = 10;

export interface PaymentPaginationResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  from: number;
  to: number;
}

function comparePaymentIds(a: string | number, b: string | number): number {
  const numericDifference = Number(a) - Number(b);
  return Number.isFinite(numericDifference) && numericDifference !== 0
    ? numericDifference
    : String(a).localeCompare(String(b));
}

function compareDatesDescending(a: string, b: string): number {
  const aDate = Date.parse(a);
  const bDate = Date.parse(b);
  const aMissing = !Number.isFinite(aDate);
  const bMissing = !Number.isFinite(bDate);
  if (aMissing !== bMissing) return aMissing ? 1 : -1;
  return aMissing ? 0 : bDate - aDate;
}

export function filterPaymentsBySearch<T extends PaymentTableRecord>(
  payments: readonly T[],
  search: string,
): T[] {
  const query = search.trim().toLowerCase();
  if (!query) return [...payments];

  return payments.filter((payment) =>
    [
      payment.id,
      payment.customer,
      payment.plan,
      payment.type,
      payment.amount,
      payment.method,
      payment.date,
      payment.status,
    ].some((value) => String(value ?? "").toLowerCase().includes(query)),
  );
}

export function filterPayments<T extends PaymentTableRecord>(
  payments: readonly T[],
  filters: Partial<Record<string, string | null | undefined>> = {},
): T[] {
  const activeFilters = PAYMENT_FILTER_CONFIG.map((definition) => ({
    definition,
    value: String(filters[definition.key] ?? "").trim(),
  })).filter((entry) => entry.value.length > 0);

  if (activeFilters.length === 0) return [...payments];

  return payments.filter((payment) =>
    activeFilters.every(
      ({ definition, value }) =>
        String(definition.getValue(payment) ?? "").trim() === value,
    ),
  );
}

export function sortPayments<T extends PaymentTableRecord>(
  payments: readonly T[],
  sort: PaymentTableSortKey,
): T[] {
  return [...payments].sort((a, b) => {
    if (sort === "amount-desc") {
      return b.amount - a.amount || comparePaymentIds(b.id, a.id);
    }

    if (sort === "date-desc") {
      return compareDatesDescending(a.date, b.date) || comparePaymentIds(b.id, a.id);
    }

    return comparePaymentIds(b.id, a.id);
  });
}

export function queryPayments<T extends PaymentTableRecord>(
  payments: readonly T[],
  query: {
    search?: string;
    filters?: PaymentFilters;
    sort?: PaymentTableSortKey;
    page?: number;
    pageSize?: number;
  } = {},
): PaymentPaginationResult<T> {
  const searched = filterPaymentsBySearch(payments, query.search ?? "");
  const filtered = filterPayments(searched, query.filters ?? {});
  const sorted = sortPayments(filtered, query.sort ?? "id-desc");
  const pageSize = Math.max(1, Math.floor(query.pageSize ?? PAYMENT_PAGE_SIZE) || 1);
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
