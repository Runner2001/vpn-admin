import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { MoreVertical, Pencil, Plus, Trash2 } from "lucide-react";
import type { StaffSession } from "../domain/staff/entities";
import { getStaffView } from "../services/staff";
import { KeyDeliveryModal } from "../components/modals/KeyDeliveryModal";
import { StaffCustomerFlow } from "./staff/StaffCustomerFlow";
import { deleteCustomer, listCustomers } from "../services/api";
import type { CustomerItem } from "../types";
import { Table, type TableColumn } from "../components/ui/Table";
import { TableToolbar } from "../components/ui/TableToolbar";
import {
  FilterPanel,
  type FilterDefinition,
  type FilterValues,
} from "../components/ui/FilterPanel";
import { Pagination } from "../components/ui/Pagination";
import { CustomerListItem } from "../components/ui/CustomerListItem";
import { UsageCell } from "../components/ui/UsageCell";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { Button } from "../components/ui/Button";
import { IconButton } from "../components/ui/IconButton";
import { CustomerModal } from "../components/modals/CustomerModal";
import { EditCustomerModal } from "../components/modals/EditCustomerModal";
import { useTranslation } from "../i18n/useTranslation";
import { translateStatus } from "../i18n/labels";
import { translateError } from "../i18n/errorMessages";
import { typographyClass } from "../i18n/typography";
import type { TranslationKey } from "../i18n/translations";
import {
  CUSTOMER_FILTER_CONFIG,
  CUSTOMER_PAGE_SIZE,
  queryCustomers,
  type CustomerFilterKey,
  type CustomerFilters,
  type CustomerSortKey,
} from "../domain/customers/rules";
import { useTableLayout } from "../utils/useTableLayout";

interface CustomersPageProps {
  staff?: StaffSession;
  search: string;
  setSearch: (value: string) => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

const FILTER_TEXT_KEYS: Record<
  CustomerFilterKey,
  { label: TranslationKey; all: TranslationKey }
> = {
  status: { label: "customers.col.status", all: "customers.allStatuses" },
  plan: { label: "customers.col.plan", all: "customers.allPlans" },
  server: { label: "customers.col.server", all: "customers.allServers" },
};

interface ActionMenuItem {
  key: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  destructive?: boolean;
}

/**
 * Phone-only "more" action menu. The menu is portaled so the rounded table
 * card cannot clip it, opens next to its trigger, closes on outside click or
 * Escape, supports arrow-key navigation, and restores focus to the trigger.
 */
function PhoneActionMenu({
  customerName,
  items,
}: {
  customerName: string;
  items: ActionMenuItem[];
}) {
  const { language, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuId = useId();
  const bodySmall = typographyClass(language, "bodySmall");
  const label = t("customers.moreActionsNamed", { name: customerName });

  useLayoutEffect(() => {
    if (!open) return;

    function updatePosition() {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const menu = menuRef.current;
      const width = menu?.offsetWidth ?? 176;
      const height = menu?.offsetHeight ?? Math.min(items.length * 36 + 8, 160);
      const margin = 8;
      const left = Math.min(
        Math.max(margin, rect.right - width),
        Math.max(margin, window.innerWidth - width - margin),
      );
      let top = rect.bottom + 4;
      if (top + height > window.innerHeight - margin && rect.top - height - 4 >= margin) {
        top = rect.top - height - 4;
      }
      setPosition({ top, left });
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, items.length]);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const menu = menuRef.current;
    const first = menu?.querySelector<HTMLElement>(
      '[role="menuitem"]:not([disabled])',
    );
    first?.focus();

    function handlePointerDown(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (menuRef.current?.contains(event.target)) return;
      if (triggerRef.current?.contains(event.target)) return;
      setOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      const active = document.activeElement;
      if (
        trigger?.isConnected &&
        (active === document.body ||
          (active instanceof Node && menu?.contains(active)))
      ) {
        trigger.querySelector<HTMLElement>("button")?.focus();
      }
    };
  }, [open]);

  function handleMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const nodes = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([disabled])',
      ) ?? [],
    );
    if (nodes.length === 0) return;
    const currentIndex = nodes.findIndex((node) => node === document.activeElement);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      nodes[(currentIndex + 1) % nodes.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      nodes[(currentIndex - 1 + nodes.length) % nodes.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      nodes[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      nodes[nodes.length - 1]?.focus();
    }
  }

  return (
    <>
      <span ref={triggerRef} className="inline-flex">
        <IconButton
          variant="tertiary"
          size="sm"
          icon={<MoreVertical />}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => setOpen((current) => !current)}
        />
      </span>
      {open
        ? createPortal(
            <div
              ref={menuRef}
              id={menuId}
              role="menu"
              aria-label={label}
              onKeyDown={handleMenuKeyDown}
              style={{
                top: position?.top ?? -9999,
                left: position?.left ?? -9999,
              }}
              className={[
                "fixed z-50 min-w-[176px] rounded-ds-8 border-ds-1 p-ds-1",
                "border-[var(--color-border-default)] bg-[var(--color-background-surface)] shadow-lg",
              ].join(" ")}
            >
              {items.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    if (item.disabled) return;
                    setOpen(false);
                    item.onSelect();
                  }}
                  className={[
                    "flex w-full items-center rounded-ds-4 px-ds-3 py-ds-2 text-left transition-colors",
                    "focus-visible:outline-none focus-visible:[box-shadow:0_0_0_1px_var(--color-background-surface),0_0_0_3px_var(--color-focus-ring)]",
                    item.disabled
                      ? "cursor-not-allowed text-[var(--color-text-disabled)]"
                      : item.destructive
                        ? "text-[var(--color-action-destructive-default)] hover:bg-[var(--color-background-surface-strong)]"
                        : "text-[var(--color-text-primary)] hover:bg-[var(--color-background-surface-strong)]",
                    bodySmall,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {item.label}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

/**
 * Customer directory with live Outline usage, Add Customer, Renew, Edit, and Delete actions.
 * Search, filtering, sorting, and pagination operate on the already loaded data.
 */
export default function CustomersPage({
  search,
  setSearch,
  staff,
  onNotice,
  onError,
  onAuthError,
}: CustomersPageProps) {
  const { t, language, formatDate } = useTranslation();
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [modal, setModal] = useState<null | { mode: "new" | "renew"; target: CustomerItem | null }>(
    null
  );
  const [issuedKey, setIssuedKey] = useState<{ url: string; name: string; renewal: boolean } | null>(null);
  const [staffFlow, setStaffFlow] = useState<null | "create" | { id: number; renewal: boolean }>(null);
  const [editTarget, setEditTarget] = useState<CustomerItem | null>(null);

  const [filters, setFilters] = useState<CustomerFilters>({});
  const [sort, setSort] = useState<CustomerSortKey>("name");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterAnchorRef = useRef<HTMLSpanElement | null>(null);
  const { ref: tableAreaRef, layout } = useTableLayout();

  // Reset to page 1 whenever the query changes (including header search updates),
  // without adding an extra render cycle through an effect.
  const querySignature = `${search}\u0000${sort}\u0000${CUSTOMER_FILTER_CONFIG.map(
    (definition) => `${definition.key}:${filters[definition.key] ?? ""}`,
  ).join("\u0000")}`;
  const [lastQuerySignature, setLastQuerySignature] = useState(querySignature);
  if (lastQuerySignature !== querySignature) {
    setLastQuerySignature(querySignature);
    setPage(1);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = staff
          ? (await getStaffView(true)).customers
          : await listCustomers("");
        if (!cancelled) setCustomers(list);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(translateError(err, "customers.loadFailed", t));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey, onAuthError, onError, t, staff]);

  const filterDefinitions = useMemo<FilterDefinition[]>(() => {
    return CUSTOMER_FILTER_CONFIG.map((definition) => {
      const optionMap = new Map<string, string>();
      for (const customer of customers) {
        const raw = String(definition.getValue(customer) ?? "").trim();
        if (!raw) continue;
        const label = definition.key === "status" ? translateStatus(raw, t) : raw;
        if (!optionMap.has(raw)) optionMap.set(raw, label);
      }
      const options = Array.from(optionMap.entries())
        .map(([value, label]) => ({ value, label }))
        .sort((a, b) => a.label.localeCompare(b.label));
      const textKeys = FILTER_TEXT_KEYS[definition.key];
      return {
        key: definition.key,
        label: t(textKeys.label),
        allLabel: t(textKeys.all),
        value: filters[definition.key] ?? "",
        options,
        inline: true,
      };
    });
  }, [customers, filters, t]);

  const filterValues = useMemo<FilterValues>(
    () =>
      Object.fromEntries(
        CUSTOMER_FILTER_CONFIG.map((definition) => [
          definition.key,
          filters[definition.key] ?? "",
        ]),
      ),
    [filters],
  );

  const activeFilterCount = filterDefinitions.reduce(
    (count, filter) => count + (filter.value.trim() ? 1 : 0),
    0,
  );

  const result = queryCustomers(customers, {
    search,
    filters,
    sort,
    page,
    pageSize: CUSTOMER_PAGE_SIZE,
  });
  const hasCustomers = customers.length > 0;
  const noResults = hasCustomers && result.totalItems === 0;

  async function handleDelete(c: CustomerItem) {
    if (!window.confirm(t("customers.confirmDelete", { name: c.full_name }))) {
      return;
    }
    onError("");
    onNotice("");
    setDeletingId(c.customer_id);
    try {
      await deleteCustomer(c.customer_id);
      onNotice(t("customers.deleted", { name: c.full_name }));
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(translateError(err, "customers.deleteFailed", t));
    } finally {
      setDeletingId(null);
    }
  }

  function openRenew(c: CustomerItem) {
    onError("");
    if (staff) {
      setStaffFlow({ id: Number(c.customer_id), renewal: c.status === "Active" });
    } else {
      setModal({ mode: "renew", target: c });
    }
  }

  function openEdit(c: CustomerItem) {
    onError("");
    setEditTarget(c);
  }

  function handleDeleteFromMenu(c: CustomerItem) {
    void handleDelete(c);
  }

  function applyFilters(values: FilterValues) {
    setFilters(
      Object.fromEntries(
        CUSTOMER_FILTER_CONFIG.map((definition) => [
          definition.key,
          values[definition.key] ?? "",
        ]),
      ) as CustomerFilters,
    );
  }

  function clearSearchAndFilters() {
    setFilters({});
    setSearch("");
  }

  const canEdit = () => !staff || staff.permissions.includes("createCustomers");

  const canStaffRenew = (c: CustomerItem) =>
    Boolean(
      staff &&
        staff.permissions.includes("issueKeys") &&
        staff.permissions.includes("collectPayments") &&
        (c.status === "Active"
          ? staff.permissions.includes("renewOwnCustomers")
          : staff.permissions.includes("createCustomers")),
    );

  const renderRenew = (c: CustomerItem) => {
    if (staff) {
      if (!canStaffRenew(c)) return null;
      return (
        <Button
          variant="tertiary"
          size="sm"
          disabled={Boolean((c as CustomerItem & { locked?: boolean }).locked)}
          onClick={() => openRenew(c)}
        >
          {t(c.status === "Active" ? "customers.renew" : "staff.issue")}
        </Button>
      );
    }
    return (
      <Button
        variant="tertiary"
        size="sm"
        onClick={() => openRenew(c)}
        className="text-[var(--color-text-link)]"
      >
        {t("customers.renew")}
      </Button>
    );
  };

  const renderEdit = (c: CustomerItem) => {
    if (!canEdit()) return null;
    return (
      <IconButton
        variant="tertiary"
        size="sm"
        icon={<Pencil />}
        onClick={() => openEdit(c)}
        title={t("customers.edit")}
        aria-label={t("customers.editNamed", { name: c.full_name })}
      />
    );
  };

  const renderDelete = (c: CustomerItem) => {
    if (staff) return null;
    return (
      <IconButton
        variant="tertiary"
        size="sm"
        icon={<Trash2 />}
        onClick={() => void handleDelete(c)}
        disabled={deletingId === c.customer_id}
        title={t("customers.delete")}
        aria-label={t("customers.deleteNamed", { name: c.full_name })}
      />
    );
  };

  const tableActions = (c: CustomerItem) => (
    <div className="flex items-center gap-ds-1">
      {renderRenew(c)}
      {renderEdit(c)}
      {renderDelete(c)}
    </div>
  );

  const phoneActions = (c: CustomerItem) => {
    const items: ActionMenuItem[] = [];
    if (!staff || canStaffRenew(c)) {
      items.push({
        key: "renew",
        label: staff
          ? t(c.status === "Active" ? "customers.renew" : "staff.issue")
          : t("customers.renew"),
        disabled: Boolean(staff && (c as CustomerItem & { locked?: boolean }).locked),
        onSelect: () => openRenew(c),
      });
    }
    if (canEdit()) {
      items.push({
        key: "edit",
        label: t("common.edit"),
        onSelect: () => openEdit(c),
      });
    }
    if (!staff) {
      items.push({
        key: "delete",
        label: t("common.delete"),
        destructive: true,
        onSelect: () => handleDeleteFromMenu(c),
      });
    }
    if (items.length === 0) return null;
    return <PhoneActionMenu customerName={c.full_name} items={items} />;
  };

  const usageSummary = (c: CustomerItem) => {
    if (c.used_gb != null && c.limit_gb != null) return `${c.used_gb} / ${c.limit_gb} GB`;
    if (c.used_gb != null) return t("shared.usedGBUnlimited", { used: c.used_gb });
    if (c.limit_gb != null) return t("shared.limitGB", { limit: c.limit_gb });
    return t("common.dash");
  };

  const expirySummary = (c: CustomerItem) =>
    c.expires_at?.trim()
      ? t("customers.expiresOn", { date: formatDate(c.expires_at) })
      : t("common.dash");

  const bodySmall = typographyClass(language, "bodySmall");

  const fullColumns: TableColumn<CustomerItem>[] = [
    {
      key: "id",
      header: t("customers.col.id"),
      width: "56px",
      render: (c) => c.customer_id,
    },
    {
      key: "name",
      header: t("customers.col.name"),
      render: (c) => (
        <span className="block truncate" title={c.full_name}>
          {c.full_name}
        </span>
      ),
    },
    {
      key: "phone",
      header: t("customers.col.phone"),
      width: "112px",
      render: (c) => (
        <span className="block truncate" title={c.phone_number}>
          {c.phone_number}
        </span>
      ),
    },
    {
      key: "server",
      header: t("customers.col.server"),
      width: "116px",
      render: (c) => (
        <span className="block truncate" title={c.server_name ?? undefined}>
          {c.server_name || t("common.dash")}
        </span>
      ),
    },
    {
      key: "plan",
      header: t("customers.col.plan"),
      width: "104px",
      render: (c) => (
        <span className="block truncate" title={c.plan_name ?? undefined}>
          {c.plan_name || t("common.dash")}
        </span>
      ),
    },
    {
      key: "expires",
      header: t("customers.col.expires"),
      width: "106px",
      render: (c) => (c.expires_at ? formatDate(c.expires_at) : t("common.dash")),
    },
    {
      key: "dataUsed",
      header: t("customers.col.dataUsed"),
      width: "184px",
      render: (c) => (
        <UsageCell used={c.used_gb} limit={c.limit_gb} remaining={c.remaining_gb} />
      ),
    },
    {
      key: "status",
      header: t("customers.col.status"),
      width: "92px",
      render: (c) => <StatusBadge status={c.status} />,
    },
    {
      key: "action",
      header: t("customers.col.action"),
      width: "176px",
      render: (c) => tableActions(c),
    },
  ];

  const mediumColumns: TableColumn<CustomerItem>[] = [
    {
      key: "customer",
      header: t("customers.col.customer"),
      render: (c) => (
        <div className="flex min-w-0 flex-col gap-ds-1">
          <span className="truncate font-ds-medium" title={c.full_name}>
            {c.full_name}
          </span>
          <span className="truncate text-[var(--color-text-secondary)]">#{c.customer_id}</span>
        </div>
      ),
    },
    {
      key: "plan",
      header: t("customers.col.plan"),
      width: "108px",
      render: (c) => (
        <div className="flex min-w-0 flex-col gap-ds-1">
          <span className="truncate" title={c.plan_name ?? undefined}>
            {c.plan_name || t("common.dash")}
          </span>
          <span
            className="truncate text-[var(--color-text-secondary)]"
            title={c.server_name ?? undefined}
          >
            {c.server_name || t("common.dash")}
          </span>
        </div>
      ),
    },
    {
      key: "usage",
      header: t("customers.col.usage"),
      width: "176px",
      render: (c) => (
        <div className="flex min-w-0 flex-col gap-ds-1">
          <span className="truncate" title={usageSummary(c)}>
            {usageSummary(c)}
          </span>
          <span className="truncate text-[var(--color-text-secondary)]" title={expirySummary(c)}>
            {expirySummary(c)}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      header: t("customers.col.status"),
      width: "92px",
      render: (c) => <StatusBadge status={c.status} />,
    },
    {
      key: "action",
      header: t("customers.col.action"),
      width: "196px",
      render: (c) => tableActions(c),
    },
  ];

  if (loading) return <LoadingCard label={t("nav.customers")} />;

  const emptyState = noResults ? (
    <div className="flex flex-col items-center gap-ds-2">
      <span>{t("customers.noResults")}</span>
      <Button variant="secondary" size="sm" onClick={clearSearchAndFilters}>
        {t("customers.clearFilters")}
      </Button>
    </div>
  ) : (
    t("common.noRecords")
  );

  return (
    <div className="min-w-0 space-y-ds-5">
      <div className="flex justify-end items-center">
        {(!staff || staff.permissions.includes("createCustomers")) && (
          <Button
            variant="primary"
            onClick={() => {
              onError("");
              if (staff) setStaffFlow("create");
              else setModal({ mode: "new", target: null });
            }}
            leadingIcon={<Plus size={16} />}
          >
            {t("customers.add")}
          </Button>
        )}
      </div>

      <div
        ref={tableAreaRef}
        className="min-w-0 overflow-hidden rounded-ds-8 border-ds-1 border-[var(--color-border-default)] bg-[var(--color-background-surface)]"
      >
        <TableToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          searchLabel={t("customers.searchPlaceholder")}
          searchPlaceholder={t("customers.searchPlaceholder")}
          filters={filterDefinitions}
          onFilterChange={(key, value) => {
            const filterKey = key as CustomerFilterKey;
            if (!CUSTOMER_FILTER_CONFIG.some((definition) => definition.key === filterKey)) {
              return;
            }
            setFilters((current) => ({ ...current, [filterKey]: value }));
            setPage(1);
          }}
          sortValue={sort}
          sortLabel={t("common.sort")}
          sortOptions={[
            { value: "name", label: t("customers.sortName") },
            { value: "expiry", label: t("customers.sortExpiry") },
          ]}
          onSortChange={(value) => {
            setSort(value === "expiry" ? "expiry" : "name");
            setPage(1);
          }}
          onOpenFilters={() => setFiltersOpen((current) => !current)}
          filtersOpen={filtersOpen}
          activeFilterCount={activeFilterCount}
          layout={layout}
          filterAnchorRef={filterAnchorRef}
        />

        <Table
          data={result.items}
          fullColumns={fullColumns}
          mediumColumns={mediumColumns}
          renderCompactItem={(c) => (
            <CustomerListItem
              name={c.full_name}
              planName={c.plan_name}
              serverName={c.server_name}
              usedGb={c.used_gb}
              limitGb={c.limit_gb}
              expiresAt={c.expires_at}
              status={c.status}
              action={phoneActions(c)}
            />
          )}
          rowKey={(c) => String(c.customer_id)}
          emptyState={emptyState}
          caption={t("customers.tableLabel")}
          layout={layout}
          className={bodySmall}
        />

        <Pagination
          page={result.page}
          pageSize={CUSTOMER_PAGE_SIZE}
          totalItems={result.totalItems}
          onPageChange={setPage}
          layout={layout}
          renderSummary={({ from, to, total }) =>
            t("customers.showing", { from, to, total })
          }
          pageNumberLabel={(pageNumber) =>
            t("common.pageNumber", { page: pageNumber })
          }
        />
      </div>

      <FilterPanel
        open={filtersOpen && layout !== "full"}
        onClose={() => setFiltersOpen(false)}
        filters={filterDefinitions}
        values={filterValues}
        onApply={applyFilters}
        layout={layout}
        anchorRef={filterAnchorRef}
      />

      {staffFlow && staff && (
        <StaffCustomerFlow
          uid={staff.uid}
          onIssued={(url) => {
            const flow = staffFlow;
            const customer =
              typeof flow === "object"
                ? customers.find((c) => Number(c.customer_id) === flow.id)
                : null;
            setIssuedKey({
              url,
              name: customer?.full_name || "",
              renewal: typeof flow === "object" && flow.renewal,
            });
          }}
          sale={staffFlow === "create" ? null : staffFlow}
          onClose={() => setStaffFlow(null)}
          onSuccess={(msg) => {
            onNotice(msg);
            setStaffFlow(null);
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
      {issuedKey && (
        <KeyDeliveryModal
          delivery={{
            accessUrl: issuedKey.url,
            customer: issuedKey.name,
            type: issuedKey.renewal ? "Renewal" : "New",
          }}
          onClose={() => setIssuedKey(null)}
        />
      )}
      {modal && (
        <CustomerModal
          mode={modal.mode}
          renewTarget={modal.target}
          onClose={() => setModal(null)}
          onError={onError}
          onSuccess={(msg) => {
            onNotice(msg);
            setModal(null);
            setRefreshKey((k) => k + 1);
          }}
        />
      )}

      {editTarget && (
        <EditCustomerModal
          staff={Boolean(staff)}
          customer={editTarget}
          onClose={() => setEditTarget(null)}
          onError={onError}
          onSuccess={(msg) => {
            onNotice(msg);
            setEditTarget(null);
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}
