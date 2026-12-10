import { useEffect, useState } from "react";
import { Copy } from "lucide-react";
import { api } from "../services/api";
import type { AccessKeyItem } from "../types";
import { copyToClipboard, filterBySearch } from "../utils/format";
import { Table } from "../components/ui/Table";
import { UsageCell } from "../components/ui/UsageCell";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";

interface AccessKeysPageProps {
  search: string;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

/**
 * Lists all Outline access keys tracked in Firestore with copy-link and revoke actions.
 */
export default function AccessKeysPage({ search, onError, onAuthError }: AccessKeysPageProps) {
  const [accessKeys, setAccessKeys] = useState<AccessKeyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [copiedId, setCopiedId] = useState("");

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

  async function handleRevoke(keyId: string | number) {
    onError("");
    try {
      await api.revokeKey(keyId);
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to revoke key");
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
              className="text-blue-600 font-medium hover:underline inline-flex items-center gap-1"
            >
              <Copy size={14} />
              {copiedId === `key-${k.id}` ? "Copied!" : "Copy link"}
            </button>
          ) : (
            "—"
          ),
          <StatusBadge key={k.id} status={k.status} />,
          k.status === "Active" ? (
            <button
              key={`rev-${k.id}`}
              onClick={() => handleRevoke(k.id)}
              className="text-red-600 font-medium hover:underline"
            >
              Revoke
            </button>
          ) : (
            "—"
          ),
        ])}
      />
    </div>
  );
}
