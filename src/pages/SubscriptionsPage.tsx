import { useEffect, useMemo, useRef, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import type { StaffSession } from "../domain/staff/entities";
import { getStaffView } from "../services/staff";
import { deleteSubscription, listSubscriptions } from "../services/api";
import type { SubscriptionItem } from "../types";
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
import { Button } from "../components/ui/Button";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { IconButton } from "../components/ui/IconButton";
import { EditSubscriptionModal } from "../components/modals/EditSubscriptionModal";
import { useTranslation } from "../i18n/useTranslation";
import { translateStatus } from "../i18n/labels";
import type { TranslationKey } from "../i18n/translations";
import { typographyClass } from "../i18n/typography";
import {
  querySubscriptions,
  SUBSCRIPTION_FILTER_CONFIG,
  SUBSCRIPTION_PAGE_SIZE,
  type SubscriptionFilterKey,
  type SubscriptionFilters,
  type SubscriptionTableSortKey,
} from "../domain/subscriptions/rules";
import { useTableLayout } from "../utils/useTableLayout";
import { translateError } from "../i18n/errorMessages";

interface SubscriptionsPageProps {
  staff?: StaffSession;
  search: string;
  setSearch: (value: string) => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

const FILTER_TEXT_KEYS: Record<
  SubscriptionFilterKey,
  { label: TranslationKey; all: TranslationKey }
> = {
  status: { label: "subscriptions.col.status", all: "subscriptions.allStatuses" },
  plan: { label: "subscriptions.col.plan", all: "subscriptions.allPlans" },
};

export default function SubscriptionsPage({
  search,
  setSearch,
  staff,
  onNotice,
  onError,
  onAuthError,
}: SubscriptionsPageProps) {
  const { t, language, formatDate } = useTranslation();
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [editTarget, setEditTarget] = useState<SubscriptionItem | null>(null);
  const [filters, setFilters] = useState<SubscriptionFilters>({});
  const [sort, setSort] = useState<SubscriptionTableSortKey>("expiry-desc");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterAnchorRef = useRef<HTMLSpanElement | null>(null);
  const { ref: tableAreaRef, layout } = useTableLayout();

  const querySignature = `${search}\u0000${sort}\u0000${SUBSCRIPTION_FILTER_CONFIG.map(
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
        const list = staff ? (await getStaffView()).subscriptions : await listSubscriptions();
        if (!cancelled) setSubscriptions(list);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(translateError(err, "subscriptions.loadFailed", t));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey, onAuthError, onError, t, staff]);

  const filterDefinitions = useMemo<FilterDefinition[]>(() => {
    return SUBSCRIPTION_FILTER_CONFIG.map((definition) => {
      const optionMap = new Map<string, string>();
      for (const subscription of subscriptions) {
        const raw = String(definition.getValue(subscription) ?? "").trim();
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
  }, [subscriptions, filters, t]);

  const filterValues = useMemo<FilterValues>(
    () =>
      Object.fromEntries(
        SUBSCRIPTION_FILTER_CONFIG.map((definition) => [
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
  const result = querySubscriptions(subscriptions, {
    search,
    filters,
    sort,
    page,
    pageSize: SUBSCRIPTION_PAGE_SIZE,
  });
  const noResults = subscriptions.length > 0 && result.totalItems === 0;
  const bodySmall = typographyClass(language, "bodySmall");

  function clearSearchAndFilters() {
    setSearch("");
    setFilters({});
    setPage(1);
  }

  function applyFilters(values: FilterValues) {
    const nextFilters: SubscriptionFilters = {};
    for (const definition of SUBSCRIPTION_FILTER_CONFIG) {
      const value = values[definition.key]?.trim();
      if (value) nextFilters[definition.key] = value;
    }
    setFilters(nextFilters);
    setPage(1);
  }

  async function handleDelete(subscription: SubscriptionItem) {
    if (
      !window.confirm(
        t("subscriptions.confirmDelete", {
          id: subscription.id,
          customer: subscription.customer,
        }),
      )
    ) {
      return;
    }
    onError("");
    onNotice("");
    setDeletingId(subscription.id);
    try {
      await deleteSubscription(subscription.id);
      onNotice(t("subscriptions.deleted", { id: subscription.id }));
      setRefreshKey((key) => key + 1);
    } catch (err: unknown) {
      onError(translateError(err, "subscriptions.deleteFailed", t));
    } finally {
      setDeletingId(null);
    }
  }

  function openEdit(subscription: SubscriptionItem) {
    onError("");
    setEditTarget(subscription);
  }

  function renderActions(subscription: SubscriptionItem) {
    if (staff) return null;
    return (
      <div className="flex items-center justify-end gap-ds-1">
        <IconButton
          variant="tertiary"
          size="sm"
          icon={<Pencil />}
          onClick={() => openEdit(subscription)}
          title={t("subscriptions.edit")}
          aria-label={t("subscriptions.editNamed", { id: subscription.id })}
        />
        <IconButton
          variant="tertiary"
          size="sm"
          icon={<Trash2 />}
          onClick={() => void handleDelete(subscription)}
          disabled={deletingId === subscription.id}
          title={t("subscriptions.delete")}
          aria-label={t("subscriptions.deleteNamed", { id: subscription.id })}
        />
      </div>
    );
  }

  const fullColumns: TableColumn<SubscriptionItem>[] = [
    {
      key: "id",
      header: t("subscriptions.col.id"),
      width: "64px",
      render: (subscription) => subscription.id,
    },
    {
      key: "customer",
      header: t("subscriptions.col.customer"),
      render: (subscription) => (
        <span className="block truncate" title={subscription.customer}>
          {subscription.customer}
        </span>
      ),
    },
    {
      key: "plan",
      header: t("subscriptions.col.plan"),
      width: "112px",
      render: (subscription) => (
        <span className="block truncate" title={subscription.plan}>
          {subscription.plan}
        </span>
      ),
    },
    {
      key: "start",
      header: t("subscriptions.col.start"),
      width: "122px",
      render: (subscription) => formatDate(subscription.startDate),
    },
    {
      key: "expiry",
      header: t("subscriptions.col.expiry"),
      width: "122px",
      render: (subscription) => formatDate(subscription.expiryDate),
    },
    {
      key: "status",
      header: t("subscriptions.col.status"),
      width: "128px",
      render: (subscription) => <StatusBadge status={subscription.status} />,
    },
    {
      key: "action",
      header: t("subscriptions.col.action"),
      width: "88px",
      align: "right",
      render: renderActions,
    },
  ];

  const mediumColumns: TableColumn<SubscriptionItem>[] = [
    {
      key: "customer",
      header: t("subscriptions.col.customer"),
      render: (subscription) => (
        <div className="flex min-w-0 flex-col gap-ds-1">
          <span className="truncate font-ds-medium" title={subscription.customer}>
            {subscription.customer}
          </span>
          <span className="truncate text-[var(--color-text-secondary)]">#{subscription.id}</span>
        </div>
      ),
    },
    {
      key: "plan",
      header: t("subscriptions.col.plan"),
      width: "112px",
      render: (subscription) => (
        <span className="block truncate" title={subscription.plan}>
          {subscription.plan}
        </span>
      ),
    },
    {
      key: "period",
      header: t("subscriptions.col.period"),
      width: "184px",
      render: (subscription) => (
        <div className="flex min-w-0 flex-col gap-ds-1">
          <span className="truncate">
            {t("subscriptions.periodStart", { date: formatDate(subscription.startDate) })}
          </span>
          <span className="truncate text-[var(--color-text-secondary)]">
            {t("subscriptions.periodExpiry", { date: formatDate(subscription.expiryDate) })}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      header: t("subscriptions.col.status"),
      width: "128px",
      render: (subscription) => <StatusBadge status={subscription.status} />,
    },
    {
      key: "action",
      header: t("subscriptions.col.action"),
      width: "88px",
      align: "right",
      render: renderActions,
    },
  ];

  if (loading) return <LoadingCard label={t("nav.subscriptions")} />;

  const emptyState = noResults ? (
    <div className="flex flex-col items-center gap-ds-2">
      <span>{t("subscriptions.noResults")}</span>
      <Button
        variant="secondary"
        size="sm"
        onClick={clearSearchAndFilters}
      >
        {t("subscriptions.clearFilters")}
      </Button>
    </div>
  ) : (
    t("common.noRecords")
  );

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
          searchLabel={t("subscriptions.searchPlaceholder")}
          searchPlaceholder={t("subscriptions.searchPlaceholder")}
          filters={filterDefinitions}
          onFilterChange={(key, value) => {
            const filterKey = key as SubscriptionFilterKey;
            if (
              !SUBSCRIPTION_FILTER_CONFIG.some(
                (definition) => definition.key === filterKey,
              )
            ) {
              return;
            }
            setFilters((current) => ({ ...current, [filterKey]: value }));
            setPage(1);
          }}
          sortValue={sort}
          sortLabel={t("common.sort")}
          sortOptions={[
            { value: "expiry-desc", label: t("subscriptions.sortExpiryLatest") },
            { value: "expiry-asc", label: t("subscriptions.sortExpirySoonest") },
            { value: "customer", label: t("subscriptions.sortCustomer") },
          ]}
          onSortChange={(value) => {
            if (
              value === "expiry-desc" ||
              value === "expiry-asc" ||
              value === "customer"
            ) {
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
          renderCompactItem={(subscription) => {
            const phoneActions: PhoneActionMenuItem[] = [
              {
                key: "edit",
                label: t("subscriptions.edit"),
                onSelect: () => openEdit(subscription),
              },
              {
                key: "delete",
                label: t("subscriptions.delete"),
                disabled: deletingId === subscription.id,
                destructive: true,
                onSelect: () => void handleDelete(subscription),
              },
            ];
            return (
              <CustomerListItem
                name={subscription.customer}
                planName={subscription.plan}
                status={subscription.status}
                action={
                  staff ? undefined : (
                    <PhoneActionMenu
                      label={t("subscriptions.moreActionsNamed", { id: subscription.id })}
                      items={phoneActions}
                    />
                  )
                }
                detailContent={
                  <>
                    <span className="truncate">#{subscription.id}</span>
                    <span className="truncate">
                      {t("subscriptions.periodStart", {
                        date: formatDate(subscription.startDate),
                      })}
                    </span>
                    <span className="truncate">
                      {t("subscriptions.periodExpiry", {
                        date: formatDate(subscription.expiryDate),
                      })}
                    </span>
                  </>
                }
              />
            );
          }}
          rowKey={(subscription) => String(subscription.id)}
          emptyState={emptyState}
          caption={t("subscriptions.tableLabel")}
          layout={layout}
          className={bodySmall}
        />

        <Pagination
          page={result.page}
          pageSize={SUBSCRIPTION_PAGE_SIZE}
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

      {editTarget && (
        <EditSubscriptionModal
          subscription={editTarget}
          onClose={() => setEditTarget(null)}
          onError={onError}
          onSuccess={(msg) => {
            onNotice(msg);
            setEditTarget(null);
            setRefreshKey((key) => key + 1);
          }}
        />
      )}
    </div>
  );
}
