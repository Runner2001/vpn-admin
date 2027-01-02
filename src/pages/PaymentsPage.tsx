import { useEffect, useMemo, useRef, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import type { StaffSession } from "../domain/staff/entities";
import { getStaffView, type StaffPayment } from "../services/staff";
import { api, confirmPayment } from "../services/api";
import type { KeyDelivery, PaymentItem } from "../types";
import { Table, type TableColumn } from "../components/ui/Table";
import { TableToolbar } from "../components/ui/TableToolbar";
import {
  FilterPanel,
  type FilterDefinition,
  type FilterValues,
} from "../components/ui/FilterPanel";
import { Pagination } from "../components/ui/Pagination";
import { CustomerListItem } from "../components/ui/CustomerListItem";
import { PhoneActionMenu, type PhoneActionMenuItem } from "../components/ui/PhoneActionMenu";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { Button } from "../components/ui/Button";
import { IconButton } from "../components/ui/IconButton";
import { KeyDeliveryModal } from "../components/modals/KeyDeliveryModal";
import { EditPaymentModal } from "../components/modals/EditPaymentModal";
import { useTranslation } from "../i18n/useTranslation";
import { translateError } from "../i18n/errorMessages";
import { translatePaymentMethod, translateStatus } from "../i18n/labels";
import type { TranslationKey } from "../i18n/translations";
import { typographyClass } from "../i18n/typography";
import {
  PAYMENT_FILTER_CONFIG,
  PAYMENT_PAGE_SIZE,
  queryPayments,
  type PaymentFilterKey,
  type PaymentFilters,
  type PaymentTableSortKey,
} from "../domain/payments/tableRules";
import { useTableLayout } from "../utils/useTableLayout";

interface PaymentsPageProps {
  staff?: StaffSession;
  search: string;
  setSearch: (value: string) => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

const FILTER_TEXT_KEYS: Record<PaymentFilterKey, { label: TranslationKey; all: TranslationKey }> = {
  status: { label: "payments.col.status", all: "payments.allStatuses" },
  method: { label: "payments.col.method", all: "payments.allMethods" },
  type: { label: "payments.col.type", all: "payments.allTypes" },
};

export default function PaymentsPage({
  setSearch,
  search,
  staff,
  onNotice,
  onError,
  onAuthError,
}: PaymentsPageProps) {
  const { t, language } = useTranslation();
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [confirmingId, setConfirmingId] = useState<string | number | null>(null);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [keyDelivery, setKeyDelivery] = useState<KeyDelivery | null>(null);
  const [editTarget, setEditTarget] = useState<PaymentItem | null>(null);
  const [filters, setFilters] = useState<PaymentFilters>({});
  const [sort, setSort] = useState<PaymentTableSortKey>("id-desc");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterAnchorRef = useRef<HTMLSpanElement | null>(null);
  const { ref: tableAreaRef, layout } = useTableLayout();

  const querySignature = `${search}\u0000${sort}\u0000${PAYMENT_FILTER_CONFIG.map(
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
        const list = staff ? (await getStaffView()).payments : await api.getPayments();
        if (!cancelled) setPayments(list);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(translateError(err, "payments.loadFailed", t));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey, onAuthError, onError, t, staff]);

  async function handleConfirm(paymentId: string | number) {
    onError("");
    setConfirmingId(paymentId);
    try {
      const result = await confirmPayment(paymentId);
      const publicToken = result?.public_token ? String(result.public_token) : "";
      const usageUrl = publicToken
        ? `${window.location.origin}${window.location.pathname}#/usage/${encodeURIComponent(publicToken)}`
        : null;
      setKeyDelivery({
        server: result?.server,
        customer: result?.customer,
        type: result?.type,
        accessUrl: result?.access_url ?? null,
        usageUrl,
        expiresAt: result?.expires_at ? String(result.expires_at).slice(0, 10) : undefined,
        simulated: Boolean(result?.simulated),
      });
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(translateError(err, "payments.confirmFailed", t));
    } finally {
      setConfirmingId(null);
    }
  }

  async function handleDelete(p: PaymentItem) {
    if (
      !window.confirm(
        t("payments.confirmDelete", {
          id: p.id,
          customer: p.customer,
          amount: Number(p.amount).toLocaleString(),
        })
      )
    ) {
      return;
    }
    onError("");
    onNotice("");
    setDeletingId(p.id);
    try {
      await api.deletePayment(p.id);
      onNotice(t("payments.deleted", { id: p.id }));
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(translateError(err, "payments.deleteFailed", t));
    } finally {
      setDeletingId(null);
    }
  }

  function openEdit(payment: PaymentItem) {
    onError("");
    setEditTarget(payment);
  }

  const filterDefinitions = useMemo<FilterDefinition[]>(() => {
    return PAYMENT_FILTER_CONFIG.map((definition) => {
      const optionMap = new Map<string, string>();
      for (const payment of payments) {
        const raw = String(definition.getValue(payment) ?? "").trim();
        if (!raw) continue;
        const label =
          definition.key === "status"
            ? translateStatus(raw, t)
            : definition.key === "method"
              ? translatePaymentMethod(raw, t)
              : raw;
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
  }, [payments, filters, t]);

  const filterValues = useMemo<FilterValues>(
    () =>
      Object.fromEntries(
        PAYMENT_FILTER_CONFIG.map((definition) => [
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
  const result = queryPayments(payments, {
    search,
    filters,
    sort,
    page,
    pageSize: PAYMENT_PAGE_SIZE,
  });
  const noResults = payments.length > 0 && result.totalItems === 0;
  const bodySmall = typographyClass(language, "bodySmall");

  function clearSearchAndFilters() {
    setSearch("");
    setFilters({});
    setPage(1);
  }

  function applyFilters(values: FilterValues) {
    const nextFilters: PaymentFilters = {};
    for (const definition of PAYMENT_FILTER_CONFIG) {
      const value = values[definition.key]?.trim();
      if (value) nextFilters[definition.key] = value;
    }
    setFilters(nextFilters);
    setPage(1);
  }

  function getPhoneActions(payment: PaymentItem): PhoneActionMenuItem[] {
    const actions: PhoneActionMenuItem[] = [];
    const canEdit = !staff || staff.permissions.includes("collectPayments");

    if (!staff && payment.status === "Pending") {
      actions.push({
        key: "confirm",
        label: confirmingId === payment.id ? t("payments.confirming") : t("payments.confirm"),
        disabled: confirmingId === payment.id,
        onSelect: () => void handleConfirm(payment.id),
      });
    }
    if (canEdit) {
      actions.push({
        key: "edit",
        label: t("payments.edit"),
        onSelect: () => openEdit(payment),
      });
    }
    if (!staff) {
      actions.push({
        key: "delete",
        label: t("payments.delete"),
        disabled: deletingId === payment.id,
        destructive: true,
        onSelect: () => void handleDelete(payment),
      });
    }
    return actions;
  }

  function renderActions(payment: PaymentItem) {
    const canEdit = !staff || staff.permissions.includes("collectPayments");
    if (staff && !canEdit) return null;

    return (
      <div className="flex items-center justify-end gap-ds-1">
        {!staff && payment.status === "Pending" && (
          <Button
            variant="primary"
            size="sm"
            loading={confirmingId === payment.id}
            onClick={() => void handleConfirm(payment.id)}
          >
            {confirmingId === payment.id ? t("payments.confirming") : t("payments.confirm")}
          </Button>
        )}
        {canEdit && (
          <IconButton
            variant="tertiary"
            size="sm"
            icon={<Pencil />}
            onClick={() => openEdit(payment)}
            title={t("payments.edit")}
            aria-label={t("payments.editNamed", { id: payment.id })}
          />
        )}
        {!staff && (
          <IconButton
            variant="tertiary"
            size="sm"
            icon={<Trash2 />}
            onClick={() => void handleDelete(payment)}
            disabled={deletingId === payment.id}
            title={t("payments.delete")}
            aria-label={t("payments.deleteNamed", { id: payment.id })}
          />
        )}
      </div>
    );
  }

  const fullColumns: TableColumn<PaymentItem>[] = [
    {
      key: "id",
      header: t("payments.col.id"),
      width: "72px",
      render: (payment) => payment.id,
    },
    {
      key: "customer",
      header: t("payments.col.customer"),
      render: (payment) => (
        <span className="block truncate" title={payment.customer}>
          {payment.customer}
        </span>
      ),
    },
    {
      key: "plan",
      header: t("payments.col.plan"),
      width: "96px",
      render: (payment) => payment.plan || "—",
    },
    {
      key: "type",
      header: t("payments.col.type"),
      width: "88px",
      render: (payment) => payment.type || "—",
    },
    {
      key: "amount",
      header: t("payments.col.amount"),
      width: "116px",
      render: (payment) => `${Number(payment.amount).toLocaleString()} MMK`,
    },
    {
      key: "method",
      header: t("payments.col.method"),
      width: "120px",
      render: (payment) => translatePaymentMethod(payment.method, t),
    },
    {
      key: "date",
      header: t("payments.col.date"),
      width: "112px",
      render: (payment) => payment.date,
    },
    {
      key: "status",
      header: t("payments.col.status"),
      width: "116px",
      render: (payment) => <StatusBadge status={payment.status} />,
    },
    {
      key: "action",
      header: t("payments.col.action"),
      width: "176px",
      align: "right",
      render: renderActions,
    },
  ];

  const mediumColumns: TableColumn<PaymentItem>[] = [
    {
      key: "customer",
      header: t("payments.col.customer"),
      render: (payment) => (
        <div className="flex min-w-0 flex-col gap-ds-1">
          <span className="truncate font-ds-medium" title={payment.customer}>
            {payment.customer}
          </span>
          <span className="truncate text-[var(--color-text-secondary)]">#{payment.id}</span>
        </div>
      ),
    },
    {
      key: "plan-type",
      header: t("payments.col.planType"),
      width: "88px",
      render: (payment) => (
        <div className="flex min-w-0 flex-col gap-ds-1">
          <span className="truncate" title={payment.plan || undefined}>
            {payment.plan || "—"}
          </span>
          <span className="truncate text-[var(--color-text-secondary)]">
            {payment.type || "—"}
          </span>
        </div>
      ),
    },
    {
      key: "amount",
      header: t("payments.col.amount"),
      width: "96px",
      render: (payment) => `${Number(payment.amount).toLocaleString()} MMK`,
    },
    {
      key: "method-date",
      header: t("payments.col.methodDate"),
      width: "104px",
      render: (payment) => (
        <div className="flex min-w-0 flex-col gap-ds-1">
          <span className="truncate">{translatePaymentMethod(payment.method, t)}</span>
          <span className="truncate text-[var(--color-text-secondary)]">{payment.date}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: t("payments.col.status"),
      width: "104px",
      render: (payment) => <StatusBadge status={payment.status} />,
    },
    {
      key: "action",
      header: t("payments.col.action"),
      width: "176px",
      align: "right",
      render: renderActions,
    },
  ];

  if (loading) return <LoadingCard label={t("nav.payments")} />;

  return (
    <div className="min-w-0 space-y-ds-5">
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
          searchLabel={t("payments.searchPlaceholder")}
          searchPlaceholder={t("payments.searchPlaceholder")}
          filters={filterDefinitions}
          onFilterChange={(key, value) => {
            const filterKey = key as PaymentFilterKey;
            if (!PAYMENT_FILTER_CONFIG.some((definition) => definition.key === filterKey)) {
              return;
            }
            setFilters((current) => ({ ...current, [filterKey]: value }));
            setPage(1);
          }}
          sortValue={sort}
          sortLabel={t("common.sort")}
          sortOptions={[
            { value: "id-desc", label: t("payments.sortIdDescending") },
            { value: "date-desc", label: t("payments.sortDateLatest") },
            { value: "amount-desc", label: t("payments.sortAmountHighest") },
          ]}
          onSortChange={(value) => {
            if (value === "id-desc" || value === "date-desc" || value === "amount-desc") {
              setSort(value);
              setPage(1);
            }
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
          renderCompactItem={(payment) => {
            const phoneActions = getPhoneActions(payment);
            const planAndType = [payment.plan, payment.type].filter(Boolean).join(" · ");
            return (
              <CustomerListItem
                name={payment.customer}
                planName={planAndType}
                status={payment.status}
                action={
                  phoneActions.length > 0 ? (
                    <PhoneActionMenu
                      label={t("payments.moreActionsNamed", { id: payment.id })}
                      items={phoneActions}
                    />
                  ) : undefined
                }
                detailContent={
                  <>
                    <span className="truncate">
                      #{payment.id} · {Number(payment.amount).toLocaleString()} MMK
                    </span>
                    <span className="truncate">
                      {translatePaymentMethod(payment.method, t)} · {payment.date || "—"}
                    </span>
                  </>
                }
              />
            );
          }}
          rowKey={(payment) => String(payment.id)}
          emptyState={
            noResults ? (
              <div className="flex flex-col items-center gap-ds-2">
                <span>{t("payments.noResults")}</span>
                <Button variant="secondary" size="sm" onClick={clearSearchAndFilters}>
                  {t("payments.clearFilters")}
                </Button>
              </div>
            ) : (
              t("common.noRecords")
            )
          }
          caption={t("payments.tableLabel")}
          layout={layout}
          className={bodySmall}
        />

        <Pagination
          page={result.page}
          pageSize={PAYMENT_PAGE_SIZE}
          totalItems={result.totalItems}
          onPageChange={setPage}
          layout={layout}
          renderSummary={({ from, to, total }) =>
            t("common.showing", { from, to, total })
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

      {keyDelivery && (
        <KeyDeliveryModal delivery={keyDelivery} onClose={() => setKeyDelivery(null)} />
      )}

      {editTarget && (
        <EditPaymentModal
          staffPayment={staff ? editTarget as StaffPayment : undefined}
          payment={editTarget}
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
