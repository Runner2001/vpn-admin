import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import type { StaffSession } from "../domain/staff/entities";
import { getStaffView } from "../services/staff";
import { deleteSubscription, listSubscriptions } from "../services/api";
import type { SubscriptionItem } from "../types";
import { filterBySearch } from "../utils/format";
import { Table } from "../components/ui/Table";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { IconButton } from "../components/ui/IconButton";
import { EditSubscriptionModal } from "../components/modals/EditSubscriptionModal";
import { useTranslation } from "../i18n/useTranslation";
import { translateError } from "../i18n/errorMessages";

interface SubscriptionsPageProps {
  staff?: StaffSession;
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
  staff,
  onNotice,
  onError,
  onAuthError,
}: SubscriptionsPageProps) {
  const { t } = useTranslation();
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [editTarget, setEditTarget] = useState<SubscriptionItem | null>(null);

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

  async function handleDelete(s: SubscriptionItem) {
    if (!window.confirm(t("subscriptions.confirmDelete", { id: s.id, customer: s.customer }))) {
      return;
    }
    onError("");
    onNotice("");
    setDeletingId(s.id);
    try {
      await deleteSubscription(s.id);
      onNotice(t("subscriptions.deleted", { id: s.id }));
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(translateError(err, "subscriptions.deleteFailed", t));
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <LoadingCard label={t("nav.subscriptions")} />;

  return (
    <div className="space-y-5">
      <Table
        columns={[
          t("subscriptions.col.id"),
          t("subscriptions.col.customer"),
          t("subscriptions.col.plan"),
          t("subscriptions.col.start"),
          t("subscriptions.col.expiry"),
          t("subscriptions.col.status"),
          t("subscriptions.col.action"),
        ]}
        rows={filterBySearch(subscriptions, search).map((s) => [
          s.id,
          s.customer,
          s.plan,
          s.startDate,
          s.expiryDate,
          <StatusBadge key={s.id} status={s.status} />,
          <div key={`act-${s.id}`} className="flex items-center gap-3">
            {!staff && <>
            <IconButton
              variant="tertiary"
              size="sm"
              icon={<Pencil />}
              onClick={() => {
                onError("");
                setEditTarget(s);
              }}
              title={t("subscriptions.edit")}
              aria-label={t("subscriptions.editNamed", { id: s.id })}
            />
            <IconButton
              variant="tertiary"
              size="sm"
              icon={<Trash2 />}
              onClick={() => handleDelete(s)}
              disabled={deletingId === s.id}
              title={t("subscriptions.delete")}
              aria-label={t("subscriptions.deleteNamed", { id: s.id })}
            /></>}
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
