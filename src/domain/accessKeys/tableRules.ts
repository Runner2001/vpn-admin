export interface AccessKeyTableRecord {
  id: string | number;
  customer: string;
  keyName?: string | null;
  outlineKeyId: string;
  server?: string | null;
  dataLimitGB?: number;
  usedGB?: number | null;
  remainingGB?: number | null;
  status: string;
}

interface AccessKeyFilterConfigEntry {
  key: string;
  getValue: (accessKey: AccessKeyTableRecord) => string | null | undefined;
}

export const ACCESS_KEY_FILTER_CONFIG = [
  { key: "status", getValue: (accessKey) => accessKey.status },
  { key: "server", getValue: (accessKey) => accessKey.server },
] as const satisfies readonly AccessKeyFilterConfigEntry[];

export type AccessKeyFilterKey = (typeof ACCESS_KEY_FILTER_CONFIG)[number]["key"];
export type AccessKeyFilters = Partial<Record<AccessKeyFilterKey, string>>;
export type AccessKeyTableSortKey = "id-desc" | "customer" | "usage-desc";

export const ACCESS_KEY_PAGE_SIZE = 10;

export interface AccessKeyPaginationResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  from: number;
  to: number;
}

function compareAccessKeyIds(a: string | number, b: string | number): number {
  const numericDifference = Number(a) - Number(b);
  return Number.isFinite(numericDifference) && numericDifference !== 0
    ? numericDifference
    : String(a).localeCompare(String(b));
}

export function filterAccessKeysBySearch<T extends AccessKeyTableRecord>(
  accessKeys: readonly T[],
  search: string,
): T[] {
  const query = search.trim().toLowerCase();
  if (!query) return [...accessKeys];

  return accessKeys.filter((accessKey) =>
    [
      accessKey.id,
      accessKey.customer,
      accessKey.keyName,
      accessKey.server,
      accessKey.outlineKeyId,
      accessKey.dataLimitGB,
      accessKey.usedGB,
      accessKey.remainingGB,
      accessKey.status,
    ].some((value) => String(value ?? "").toLowerCase().includes(query)),
  );
}

export function filterAccessKeys<T extends AccessKeyTableRecord>(
  accessKeys: readonly T[],
  filters: Partial<Record<string, string | null | undefined>> = {},
): T[] {
  const activeFilters = ACCESS_KEY_FILTER_CONFIG.map((definition) => ({
    definition,
    value: String(filters[definition.key] ?? "").trim(),
  })).filter((entry) => entry.value.length > 0);

  if (activeFilters.length === 0) return [...accessKeys];

  return accessKeys.filter((accessKey) =>
    activeFilters.every(
      ({ definition, value }) =>
        String(definition.getValue(accessKey) ?? "").trim() === value,
    ),
  );
}

export function sortAccessKeys<T extends AccessKeyTableRecord>(
  accessKeys: readonly T[],
  sort: AccessKeyTableSortKey,
): T[] {
  return [...accessKeys].sort((a, b) => {
    if (sort === "customer") {
      const byCustomer = a.customer.trim().toLowerCase().localeCompare(
        b.customer.trim().toLowerCase(),
      );
      return byCustomer || compareAccessKeyIds(b.id, a.id);
    }

    if (sort === "usage-desc") {
      const aMissing = a.usedGB == null || !Number.isFinite(a.usedGB);
      const bMissing = b.usedGB == null || !Number.isFinite(b.usedGB);
      if (aMissing !== bMissing) return aMissing ? 1 : -1;
      const byUsage = aMissing ? 0 : (b.usedGB ?? 0) - (a.usedGB ?? 0);
      return byUsage || compareAccessKeyIds(b.id, a.id);
    }

    return compareAccessKeyIds(b.id, a.id);
  });
}

export function queryAccessKeys<T extends AccessKeyTableRecord>(
  accessKeys: readonly T[],
  query: {
    search?: string;
    filters?: AccessKeyFilters;
    sort?: AccessKeyTableSortKey;
    page?: number;
    pageSize?: number;
  } = {},
): AccessKeyPaginationResult<T> {
  const searched = filterAccessKeysBySearch(accessKeys, query.search ?? "");
  const filtered = filterAccessKeys(searched, query.filters ?? {});
  const sorted = sortAccessKeys(filtered, query.sort ?? "id-desc");
  const pageSize = Math.max(1, Math.floor(query.pageSize ?? ACCESS_KEY_PAGE_SIZE) || 1);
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
