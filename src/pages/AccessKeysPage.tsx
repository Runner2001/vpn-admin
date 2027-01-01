import { useEffect, useState } from "react";
import { Copy, Pencil, Trash2 } from "lucide-react";
import type { StaffSession } from "../domain/staff/entities";
import { getStaffView } from "../services/staff";
import { deleteKey, ensureUsageLink, listKeys, revokeKey } from "../services/api";
import type { AccessKeyItem } from "../types";
import { copyToClipboard, filterBySearch } from "../utils/format";
import { Table } from "../components/ui/Table";
import { UsageCell } from "../components/ui/UsageCell";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { Button } from "../components/ui/Button";
import { IconButton } from "../components/ui/IconButton";
import { EditKeyModal } from "../components/modals/EditKeyModal";
import { useTranslation } from "../i18n/useTranslation";
import { translateError } from "../i18n/errorMessages";

interface AccessKeysPageProps {
  staff?: StaffSession;
  search: string;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

/**
 * Lists all Outline access keys tracked in Firestore with copy-link, edit, revoke, and delete actions.
 */
export default function AccessKeysPage({
  search,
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

  async function handleUsageLink(k: AccessKeyItem) {
    onError("");
    setCreatingUsageId(k.id);
    try {
      let token = k.publicToken;
      if (!token) {
        const result = await ensureUsageLink(k.id);
        token = result.publicToken;
        setAccessKeys((keys) =>
          keys.map((item) => (item.id === k.id ? { ...item, publicToken: token } : item))
        );
      }
      const url = `${window.location.origin}${window.location.pathname}#/usage/${encodeURIComponent(token)}`;
      const ok = await copyToClipboard(url);
      setCopiedId(ok ? `usage-${k.id}` : "failed");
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
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(translateError(err, "accessKeys.revokeFailed", t));
    }
  }

  async function handleDelete(k: AccessKeyItem) {
    if (!window.confirm(t("accessKeys.confirmDelete", { id: k.id, customer: k.customer }))) {
      return;
    }
    onError("");
    onNotice("");
    setDeletingId(k.id);
    try {
      await deleteKey(k.id);
      onNotice(t("accessKeys.deleted", { id: k.id }));
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(translateError(err, "accessKeys.deleteFailed", t));
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <LoadingCard label={t("nav.accessKeys")} />;

  return (
    <div className="space-y-5">
      <Table
        columns={[
          t("accessKeys.col.id"),
          t("accessKeys.col.customer"),
          t("accessKeys.col.server"),
          t("accessKeys.col.outlineKeyId"),
          t("accessKeys.col.data"),
          t("accessKeys.col.accessLink"),
          t("accessKeys.col.usageLink"),
          t("accessKeys.col.status"),
          t("accessKeys.col.action"),
        ]}
        rows={filterBySearch(accessKeys, search).map((k) => [
          k.id,
          k.customer,
          k.server || "—",
          k.outlineKeyId,
          <UsageCell
            key={`usage-${k.id}`}
            used={k.usedGB}
            limit={k.dataLimitGB && k.dataLimitGB > 0 ? k.dataLimitGB : null}
            remaining={k.remainingGB}
          />,
          k.status === "Active" && k.accessUrl ? (
            <button
              key={`copy-${k.id}`}
              onClick={() => handleCopy(k.accessUrl as string, `key-${k.id}`)}
              className="text-[var(--color-text-link)] font-medium hover:underline inline-flex items-center gap-1"
            >
              <Copy size={14} />
              {copiedId === `key-${k.id}` ? t("accessKeys.copied") : t("accessKeys.copyLink")}
            </button>
          ) : (
            "—"
          ),
          k.status === "Active" ? (
            <button
              key={`usage-link-${k.id}`}
              onClick={() => void handleUsageLink(k)}
              disabled={creatingUsageId === k.id}
              className="text-[var(--color-text-link)] font-medium hover:underline disabled:opacity-50"
            >
              {creatingUsageId === k.id
                ? t("accessKeys.creating")
                : copiedId === `usage-${k.id}`
                  ? t("accessKeys.copied")
                  : t("accessKeys.copyLink")}
            </button>
          ) : (
            "—"
          ),
          <StatusBadge key={k.id} status={k.status} />,
          <div key={`act-${k.id}`} className="flex items-center gap-3">
            {k.status === "Active" && (
              <>
                <IconButton
                  variant="tertiary"
                  size="sm"
                  icon={<Pencil />}
                  onClick={() => {
                    onError("");
                    setEditTarget(k);
                  }}
                  title={t("accessKeys.edit")}
                  aria-label={t("accessKeys.editNamed", { id: k.id })}
                />
                {!staff && <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleRevoke(k.id)}
                >
                  {t("accessKeys.revoke")}
                </Button>}
              </>
            )}
            {!staff && <IconButton
              variant="tertiary"
              size="sm"
              icon={<Trash2 />}
              onClick={() => handleDelete(k)}
              disabled={deletingId === k.id}
              title={t("accessKeys.delete")}
              aria-label={t("accessKeys.deleteNamed", { id: k.id })}
            />}
          </div>,
        ])}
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
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}
