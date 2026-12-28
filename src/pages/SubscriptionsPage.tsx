import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { api } from "../services/api";
import type { SubscriptionItem } from "../types";
import { filterBySearch } from "../utils/format";
import { Table } from "../components/ui/Table";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { EditSubscriptionModal } from "../components/modals/EditSubscriptionModal";

interface SubscriptionsPageProps {
  search: string;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

/**
 * Displays all customer subscriptions sorted by expiry date with Edit and Delete actions.
 */
export default function SubscriptionsPage({
  search,
  onNotice,
  onError,
  onAuthError,
}: SubscriptionsPageProps) {
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [editTarget, setEditTarget] = useState<SubscriptionItem | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await api.getSubscriptions();
        if (!cancelled) setSubscriptions(list);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(err instanceof Error ? err.message : "Failed to load subscriptions");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey, onAuthError, onError]);

  async function handleDelete(s: SubscriptionItem) {
    if (!window.confirm(`Delete subscription #${s.id} for "${s.customer}"?`)) return;
    onError("");
    onNotice("");
    setDeletingId(s.id);
    try {
      await api.deleteSubscription(s.id);
      onNotice(`Subscription #${s.id} deleted.`);
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to delete subscription");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <LoadingCard label="Subscriptions" />;

  return (
    <div className="space-y-5">
      <h3 className="font-semibold text-slate-800">Subscription Management</h3>
      <Table
        columns={["ID", "Customer", "Plan", "Start", "Expiry", "Status", "Action"]}
        rows={filterBySearch(subscriptions, search).map((s) => [
          s.id,
          s.customer,
          s.plan,
          s.startDate,
          s.expiryDate,
          <StatusBadge key={s.id} status={s.status} />,
          <div key={`act-${s.id}`} className="flex items-center gap-3">
            <button
              onClick={() => {
                onError("");
                setEditTarget(s);
              }}
              title="Edit subscription"
              aria-label={`Edit subscription #${s.id}`}
              className="text-gray-500 hover:text-[var(--color-text-link)]"
            >
              <Pencil size={15} />
            </button>
            <button
              onClick={() => handleDelete(s)}
              disabled={deletingId === s.id}
              title="Delete subscription"
              aria-label={`Delete subscription #${s.id}`}
              className="text-gray-500 hover:text-red-600 disabled:opacity-50"
            >
              <Trash2 size={15} />
            </button>
          </div>,
        ])}
      />

      {editTarget && (
        <EditSubscriptionModal
          subscription={editTarget}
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
