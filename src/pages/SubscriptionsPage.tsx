import { useEffect, useState } from "react";
import { api } from "../services/api";
import type { SubscriptionItem } from "../types";
import { filterBySearch } from "../utils/format";
import { Table } from "../components/ui/Table";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";

interface SubscriptionsPageProps {
  search: string;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

/**
 * Displays all customer subscriptions sorted by expiry date.
 */
export default function SubscriptionsPage({
  search,
  onError,
  onAuthError,
}: SubscriptionsPageProps) {
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [loading, setLoading] = useState(true);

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
  }, [onAuthError, onError]);

  if (loading) return <LoadingCard label="Subscriptions" />;

  return (
    <div className="space-y-5">
      <h3 className="font-semibold text-slate-800">Subscription Management</h3>
      <Table
        columns={["ID", "Customer", "Plan", "Start", "Expiry", "Status"]}
        rows={filterBySearch(subscriptions, search).map((s) => [
          s.id,
          s.customer,
          s.plan,
          s.startDate,
          s.expiryDate,
          <StatusBadge key={s.id} status={s.status} />,
        ])}
      />
    </div>
  );
}
