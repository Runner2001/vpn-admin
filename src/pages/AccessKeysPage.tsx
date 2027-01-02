import { useEffect, useMemo, useRef, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import type { StaffSession } from "../domain/staff/entities";
import { getStaffView } from "../services/staff";
import { deleteKey, ensureUsageLink, listKeys, revokeKey } from "../services/api";
import type { AccessKeyItem } from "../types";
import { copyToClipboard } from "../utils/format";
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
import { UsageCell } from "../components/ui/UsageCell";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { Button } from "../components/ui/Button";
import { IconButton } from "../components/ui/IconButton";
import { EditKeyModal } from "../components/modals/EditKeyModal";
import { useTranslation } from "../i18n/useTranslation";
import { translateError } from "../i18n/errorMessages";
import { translateStatus } from "../i18n/labels";
import type { TranslationKey } from "../i18n/translations";
import {
  ACCESS_KEY_FILTER_CONFIG,
  ACCESS_KEY_PAGE_SIZE,
  queryAccessKeys,
  type AccessKeyFilterKey,
  type AccessKeyFilters,
  type AccessKeyTableSortKey,
} from "../domain/accessKeys/tableRules";
import { useTableLayout } from "../utils/useTableLayout";

interface AccessKeysPageProps {
  staff?: StaffSession;
  search: string;
  setSearch: (value: string) => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

const FILTER_TEXT_KEYS: Record<
  AccessKeyFilterKey,
  { label: TranslationKey; all: TranslationKey }
> = {
  status: { label: "accessKeys.col.status", all: "accessKeys.allStatuses" },
  server: { label: "accessKeys.col.server", all: "accessKeys.allServers" },
};

function isAccessKeyTableSortKey(value: string): value is AccessKeyTableSortKey {
  return value === "id-desc" || value === "customer" || value === "usage-desc";
}

export default function AccessKeysPage({
  search,
  setSearch,
  staff,
  onNotice,
  onError,
  onAuthError,
}: AccessKeysPageProps) {
  const { t } = useTranslation();
  const [accessKeys, setAccessKeys] = useState<AccessKeyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [copiedId, setCopiedId] = useState("");
  const [creatingUsageId, setCreatingUsageId] = useState<string | number | null>(null);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [editTarget, setEditTarget] = useState<AccessKeyItem | null>(null);
  const [filters, setFilters] = useState<AccessKeyFilters>({});
  const [sort, setSort] = useState<AccessKeyTableSortKey>("id-desc");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterAnchorRef = useRef<HTMLSpanElement | null>(null);
  const { ref: tableAreaRef, layout } = useTableLayout();

  const querySignature = `${search}\u0000${sort}\u0000${ACCESS_KEY_FILTER_CONFIG.map(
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
        const list = staff ? (await getStaffView(true)).keys : await listKeys();
        if (!cancelled) setAccessKeys(list);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(translateError(err, "accessKeys.loadFailed", t));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey, onAuthError, onError, t, staff]);

  async function handleCopy(url: string, id: string) {
    const ok = await copyToClipboard(url);
    setCopiedId(ok ? id : "failed");
    setTimeout(() => setCopiedId(""), 2000);
  }

  async function handleUsageLink(accessKey: AccessKeyItem) {
    onError("");
    setCreatingUsageId(accessKey.id);
    try {
      let token = accessKey.publicToken;
      if (!token) {
        const result = await ensureUsageLink(accessKey.id);
        token = result.publicToken;
        setAccessKeys((keys) =>
          keys.map((item) =>
            item.id === accessKey.id ? { ...item, publicToken: token } : item,
          ),
        );
      }
      const url = `${window.location.origin}${window.location.pathname}#/usage/${encodeURIComponent(token)}`;
      const ok = await copyToClipboard(url);
      setCopiedId(ok ? `usage-${accessKey.id}` : "failed");
      setTimeout(() => setCopiedId(""), 2000);
    } catch (err: unknown) {
      onError(translateError(err, "accessKeys.createUsageFailed", t));
    } finally {
      setCreatingUsageId(null);
    }
  }

  async function handleRevoke(keyId: string | number) {
    onError("");
    onNotice("");
    try {
      await revokeKey(keyId);
      onNotice(t("accessKeys.revoked", { id: keyId }));
      setRefreshKey((current) => current + 1);
    } catch (err: unknown) {
      onError(translateError(err, "accessKeys.revokeFailed", t));
    }
  }

  async function handleDelete(accessKey: AccessKeyItem) {
    if (
      !window.confirm(
        t("accessKeys.confirmDelete", {
          id: accessKey.id,
          customer: accessKey.customer,
        }),
      )
    ) {
      return;
    }
    onError("");
    onNotice("");
    setDeletingId(accessKey.id);
    try {
      await deleteKey(accessKey.id);
      onNotice(t("accessKeys.deleted", { id: accessKey.id }));
      setRefreshKey((current) => current + 1);
    } catch (err: unknown) {
      onError(translateError(err, "accessKeys.deleteFailed", t));
    } finally {
      setDeletingId(null);
    }
  }

  const filterDefinitions = useMemo<FilterDefinition[]>(() => {
    return ACCESS_KEY_FILTER_CONFIG.map((definition) => {
      const optionMap = new Map<string, string>();
      for (const accessKey of accessKeys) {
        const raw = String(definition.getValue(accessKey) ?? "").trim();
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
  }, [accessKeys, filters, t]);

  const filterValues = useMemo<FilterValues>(
    () =>
      Object.fromEntries(
        ACCESS_KEY_FILTER_CONFIG.map((definition) => [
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
  const result = queryAccessKeys(accessKeys, {
    search,
    filters,
    sort,
    page,
    pageSize: ACCESS_KEY_PAGE_SIZE,
  });
  const noResults = accessKeys.length > 0 && result.totalItems === 0;
  function clearSearchAndFilters() {
    setSearch("");
    setFilters({});
    setPage(1);
  }

  function applyFilters(values: FilterValues) {
    const nextFilters: AccessKeyFilters = {};
    for (const definition of ACCESS_KEY_FILTER_CONFIG) {
      const value = values[definition.key]?.trim();
      if (value) nextFilters[definition.key] = value;
    }
    setFilters(nextFilters);
    setPage(1);
  }

  function openEdit(accessKey: AccessKeyItem) {
    onError("");
    setEditTarget(accessKey);
  }

  function getPhoneActions(accessKey: AccessKeyItem): PhoneActionMenuItem[] {
    const actions: PhoneActionMenuItem[] = [];
    const isActive = accessKey.status === "Active";

    if (isActive && accessKey.accessUrl) {
      const url = accessKey.accessUrl;
      actions.push({
        key: "copy-access-link",
        label:
          copiedId === `key-${accessKey.id}`
            ? t("accessKeys.copied")
            : t("accessKeys.copyAccessLink"),
        onSelect: () => void handleCopy(url, `key-${accessKey.id}`),
      });
    }
    if (isActive) {
      actions.push({
        key: "copy-usage-link",
        label:
          creatingUsageId === accessKey.id
            ? t("accessKeys.creating")
            : t("accessKeys.copyUsageLink"),
        disabled: creatingUsageId === accessKey.id,
        onSelect: () => void handleUsageLink(accessKey),
      });
      actions.push({
        key: "edit",
        label: t("accessKeys.edit"),
        onSelect: () => openEdit(accessKey),
      });
    }
    if (!staff && isActive) {
      actions.push({
        key: "revoke",
        label: t("accessKeys.revoke"),
        destructive: true,
        onSelect: () => void handleRevoke(accessKey.id),
      });
    }
    if (!staff) {
      actions.push({
        key: "delete",
        label: t("accessKeys.delete"),
        disabled: deletingId === accessKey.id,
        destructive: true,
        onSelect: () => void handleDelete(accessKey),
      });
    }
    return actions;
  }

  function renderAccessLink(accessKey: AccessKeyItem, compact = false) {
    const url = accessKey.accessUrl;
    if (accessKey.status !== "Active" || !url) return t("common.dash");
    const copyId = `key-${accessKey.id}`;
    return (
      <Button
        variant="tertiary"
        size="sm"
        onClick={() => void handleCopy(url, copyId)}
        aria-label={t("accessKeys.copyAccessLinkNamed", { id: accessKey.id })}
      >
        {compact
          ? t("accessKeys.accessShort")
          : copiedId === copyId
            ? t("accessKeys.copied")
            : t("accessKeys.copyLink")}
      </Button>
    );
  }

  function renderUsageLink(accessKey: AccessKeyItem, compact = false) {
    if (accessKey.status !== "Active") return t("common.dash");
    const isCreating = creatingUsageId === accessKey.id;
    const wasCopied = copiedId === `usage-${accessKey.id}`;
    return (
      <Button
        variant="tertiary"
        size="sm"
        loading={isCreating}
        onClick={() => void handleUsageLink(accessKey)}
        aria-label={t("accessKeys.copyUsageLinkNamed", { id: accessKey.id })}
      >
        {compact
          ? t("accessKeys.usageShort")
          : isCreating
            ? t("accessKeys.creating")
            : wasCopied
              ? t("accessKeys.copied")
              : t("accessKeys.copyLink")}
      </Button>
    );
  }

  function renderActions(accessKey: AccessKeyItem) {
    const isActive = accessKey.status === "Active";
    if (staff && !isActive) return null;

    return (
      <div className="flex items-center justify-end gap-ds-1">
        {isActive && (
          <>
            <IconButton
              variant="tertiary"
              size="sm"
              icon={<Pencil />}
              onClick={() => openEdit(accessKey)}
              title={t("accessKeys.edit")}
              aria-label={t("accessKeys.editNamed", { id: accessKey.id })}
            />
            {!staff && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => void handleRevoke(accessKey.id)}
              >
                {t("accessKeys.revoke")}
              </Button>
            )}
          </>
        )}
        {!staff && (
          <IconButton
            variant="tertiary"
            size="sm"
            icon={<Trash2 />}
            onClick={() => void handleDelete(accessKey)}
            disabled={deletingId === accessKey.id}
            title={t("accessKeys.delete")}
            aria-label={t("accessKeys.deleteNamed", { id: accessKey.id })}
          />
        )}
      </div>
    );
  }

  const fullColumns: TableColumn<AccessKeyItem>[] = [
    {
      key: "id",
      header: t("accessKeys.col.id"),
      width: "56px",
      render: (accessKey) => accessKey.id,
    },
    {
      key: "customer",
      header: t("accessKeys.col.customer"),
      render: (accessKey) => accessKey.customer,
    },
    {
      key: "server",
      header: t("accessKeys.col.server"),
      width: "96px",
      render: (accessKey) => accessKey.server || t("common.dash"),
    },
    {
      key: "outlineKeyId",
      header: t("accessKeys.col.outlineKeyId"),
      width: "112px",
      cellClassName: "max-w-0 truncate",
      render: (accessKey) => (
        <span className="block truncate" title={accessKey.outlineKeyId}>
          {accessKey.outlineKeyId}
        </span>
      ),
    },
    {
      key: "data",
      header: t("accessKeys.col.data"),
      width: "184px",
      render: (accessKey) => (
        <UsageCell
          used={accessKey.usedGB}
          limit={
            accessKey.dataLimitGB && accessKey.dataLimitGB > 0
              ? accessKey.dataLimitGB
              : null
          }
          remaining={accessKey.remainingGB}
        />
      ),
    },
    {
      key: "accessLink",
      header: t("accessKeys.col.accessLink"),
      width: "120px",
      render: (accessKey) => renderAccessLink(accessKey),
    },
    {
      key: "usageLink",
      header: t("accessKeys.col.usageLink"),
      width: "120px",
      render: (accessKey) => renderUsageLink(accessKey),
    },
    {
      key: "status",
      header: t("accessKeys.col.status"),
      width: "96px",
      render: (accessKey) => <StatusBadge status={accessKey.status} />,
    },
    {
      key: "actions",
      header: t("accessKeys.col.action"),
      width: "176px",
      align: "right",
      render: renderActions,
    },
  ];

  const mediumColumns: TableColumn<AccessKeyItem>[] = [
    {
      key: "customerDetails",
      header: t("accessKeys.col.customer"),
      render: (accessKey) => (
        <div className="flex min-w-0 flex-col gap-ds-1">
          <span className="truncate font-ds-semibold" title={accessKey.customer}>
            {accessKey.customer}
          </span>
          <span className="truncate text-[var(--color-text-secondary)]">
            {t("accessKeys.keyIdDetails", { id: accessKey.id })}
          </span>
          <span className="truncate text-[var(--color-text-secondary)]">
            {t("accessKeys.serverDetails", {
              server: accessKey.server || t("common.dash"),
            })}
          </span>
          <span className="truncate text-[var(--color-text-secondary)]" title={accessKey.outlineKeyId}>
            {t("accessKeys.outlineKeyDetails", { id: accessKey.outlineKeyId })}
          </span>
        </div>
      ),
    },
    {
      key: "data",
      header: t("accessKeys.col.data"),
      width: "184px",
      render: (accessKey) => (
        <UsageCell
          used={accessKey.usedGB}
          limit={
            accessKey.dataLimitGB && accessKey.dataLimitGB > 0
              ? accessKey.dataLimitGB
              : null
          }
          remaining={accessKey.remainingGB}
        />
      ),
    },
    {
      key: "links",
      header: t("accessKeys.col.links"),
      width: "136px",
      cellClassName: "align-middle",
      render: (accessKey) => (
        <div className="flex flex-col items-start">
          {renderAccessLink(accessKey, true)}
          {renderUsageLink(accessKey, true)}
        </div>
      ),
    },
    {
      key: "status",
      header: t("accessKeys.col.status"),
      width: "96px",
      render: (accessKey) => <StatusBadge status={accessKey.status} />,
    },
    {
      key: "actions",
      header: t("accessKeys.col.action"),
      width: "176px",
      align: "right",
      render: renderActions,
    },
  ];

  const sortOptions = [
    { value: "id-desc", label: t("accessKeys.sort.idDescending") },
    { value: "customer", label: t("accessKeys.sort.customer") },
    { value: "usage-desc", label: t("accessKeys.sort.usageHighest") },
  ];
  const emptyState = noResults ? (
    <div className="flex flex-col items-center gap-ds-2">
      <span>{t("accessKeys.noResults")}</span>
      <Button variant="tertiary" size="sm" onClick={clearSearchAndFilters}>
        {t("common.clear")}
      </Button>
    </div>
  ) : undefined;

  if (loading) return <LoadingCard label={t("nav.accessKeys")} />;

  return (
    <div ref={tableAreaRef} className="min-w-0 space-y-5">
      <div className="min-w-0 overflow-hidden rounded-ds-8 border-ds-1 border-[var(--color-border-default)] bg-[var(--color-background-surface)]">
        <TableToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          searchLabel={t("accessKeys.searchLabel")}
          searchPlaceholder={t("accessKeys.searchPlaceholder")}
          filters={filterDefinitions}
          onFilterChange={(key, value) => {
            if (key === "status" || key === "server") {
              setFilters((current) => ({ ...current, [key]: value || undefined }));
              setPage(1);
            }
          }}
          sortValue={sort}
          sortLabel={t("accessKeys.sortLabel")}
          sortOptions={sortOptions}
          onSortChange={(value) => {
            if (isAccessKeyTableSortKey(value)) {
              setSort(value);
              setPage(1);
            }
          }}
          onOpenFilters={() => setFiltersOpen(true)}
          filtersOpen={filtersOpen}
          activeFilterCount={activeFilterCount}
          layout={layout}
          filterAnchorRef={filterAnchorRef}
        />

        <Table
          data={result.items}
          fullColumns={fullColumns}
          mediumColumns={mediumColumns}
          rowKey={(accessKey) => accessKey.id}
          renderCompactItem={(accessKey) => {
            const phoneActions = getPhoneActions(accessKey);
            return (
              <CustomerListItem
                name={accessKey.customer}
                serverName={accessKey.server}
                status={accessKey.status}
                detailContent={
                  <>
                    <span className="truncate">
                      {t("accessKeys.keyIdDetails", { id: accessKey.id })}
                    </span>
                    <span className="truncate" title={accessKey.outlineKeyId}>
                      {t("accessKeys.outlineKeyDetails", { id: accessKey.outlineKeyId })}
                    </span>
                    <UsageCell
                      used={accessKey.usedGB}
                      limit={
                        accessKey.dataLimitGB && accessKey.dataLimitGB > 0
                          ? accessKey.dataLimitGB
                          : null
                      }
                      remaining={accessKey.remainingGB}
                    />
                  </>
                }
                action={
                  phoneActions.length > 0 ? (
                    <PhoneActionMenu
                      label={t("accessKeys.moreActionsNamed", { id: accessKey.id })}
                      items={phoneActions}
                    />
                  ) : undefined
                }
              />
            );
          }}
          emptyState={emptyState}
          caption={t("accessKeys.title")}
          layout={layout}
        />

        <Pagination
          page={result.page}
          pageSize={ACCESS_KEY_PAGE_SIZE}
          totalItems={result.totalItems}
          onPageChange={setPage}
          layout={layout}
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
        <EditKeyModal
          staff={Boolean(staff)}
          accessKey={editTarget}
          onClose={() => setEditTarget(null)}
          onError={onError}
          onSuccess={(msg) => {
            onNotice(msg);
            setEditTarget(null);
            setRefreshKey((current) => current + 1);
          }}
        />
      )}
    </div>
  );
}
