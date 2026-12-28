import { useEffect, useState } from "react";
import { Copy, Pencil, Trash2 } from "lucide-react";
import { api } from "../services/api";
import type { AccessKeyItem } from "../types";
import { copyToClipboard, filterBySearch } from "../utils/format";
import { Table } from "../components/ui/Table";
import { UsageCell } from "../components/ui/UsageCell";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { Button } from "../components/ui/Button";
import { EditKeyModal } from "../components/modals/EditKeyModal";

interface AccessKeysPageProps {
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
  onNotice,
  onError,
  onAuthError,
}: AccessKeysPageProps) {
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
        const list = await api.getKeys();
        if (!cancelled) setAccessKeys(list);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(err instanceof Error ? err.message : "Failed to load access keys");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey, onAuthError, onError]);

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
        const result = await api.ensureUsageLink(k.id);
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
      onError(err instanceof Error ? err.message : "Failed to create usage link");
    } finally {
      setCreatingUsageId(null);
    }
  }

  async function handleRevoke(keyId: string | number) {
    onError("");
    onNotice("");
    try {
      await api.revokeKey(keyId);
      onNotice(`Access key #${keyId} revoked.`);
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to revoke key");
    }
  }

  async function handleDelete(k: AccessKeyItem) {
    if (
      !window.confirm(
        `Delete access key #${k.id} (${k.customer})? If active, it will also be removed from the Outline server.`
      )
    ) {
      return;
    }
    onError("");
    onNotice("");
    setDeletingId(k.id);
    try {
      await api.deleteKey(k.id);
      onNotice(`Access key #${k.id} deleted.`);
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to delete key");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <LoadingCard label="Access Keys" />;

  return (
    <div className="space-y-5">
      <h3 className="font-semibold text-slate-800">Outline Access Keys</h3>
      <Table
        columns={[
          "ID",
          "Customer",
          "Server",
          "Outline Key ID",
          "Data",
          "Access Link",
          "Usage Link",
          "Status",
          "Action",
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
              {copiedId === `key-${k.id}` ? "Copied!" : "Copy link"}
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
                ? "Creating..."
                : copiedId === `usage-${k.id}`
                  ? "Copied!"
                  : "Copy link"}
            </button>
          ) : (
            "—"
          ),
          <StatusBadge key={k.id} status={k.status} />,
          <div key={`act-${k.id}`} className="flex items-center gap-3">
            {k.status === "Active" && (
              <>
                <button
                  onClick={() => {
                    onError("");
                    setEditTarget(k);
                  }}
                  title="Edit key"
                  aria-label={`Edit key #${k.id}`}
                  className="text-gray-500 hover:text-[var(--color-text-link)]"
                >
                  <Pencil size={15} />
                </button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleRevoke(k.id)}
                >
                  Revoke
                </Button>
              </>
            )}
            <button
              onClick={() => handleDelete(k)}
              disabled={deletingId === k.id}
              title="Delete key"
              aria-label={`Delete key #${k.id}`}
              className="text-gray-500 hover:text-red-600 disabled:opacity-50"
            >
              <Trash2 size={15} />
            </button>
          </div>,
        ])}
      />

      {editTarget && (
        <EditKeyModal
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
