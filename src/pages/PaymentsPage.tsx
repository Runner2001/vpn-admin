import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import type { StaffSession } from "../domain/staff/entities";
import { getStaffView, type StaffPayment } from "../infrastructure/http/staffDashboardClient";
import { api } from "../services/api";
import type { KeyDelivery, PaymentItem } from "../types";
import { filterBySearch } from "../utils/format";
import { Table } from "../components/ui/Table";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { Button } from "../components/ui/Button";
import { IconButton } from "../components/ui/IconButton";
import { KeyDeliveryModal } from "../components/modals/KeyDeliveryModal";
import { EditPaymentModal } from "../components/modals/EditPaymentModal";
import { useTranslation } from "../i18n/useTranslation";
import { translateError } from "../i18n/errorMessages";
import { translatePaymentMethod } from "../i18n/labels";

interface PaymentsPageProps {
  staff?: StaffSession;
  search: string;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

/**
 * Payment history, confirmation workflow, and Edit/Delete actions.
 * Confirming a pending payment provisions or extends the customer's Outline key
 * and opens `KeyDeliveryModal` with the `ss://` link.
 */
export default function PaymentsPage({
  search,
  staff,
  onNotice,
  onError,
  onAuthError,
}: PaymentsPageProps) {
  const { t } = useTranslation();
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [confirmingId, setConfirmingId] = useState<string | number | null>(null);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [keyDelivery, setKeyDelivery] = useState<KeyDelivery | null>(null);
  const [editTarget, setEditTarget] = useState<PaymentItem | null>(null);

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
      const result = await api.confirmPayment(paymentId);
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

  if (loading) return <LoadingCard label={t("nav.payments")} />;

  return (
    <div className="space-y-5">
      <Table
        columns={[
          t("payments.col.id"),
          t("payments.col.customer"),
          t("payments.col.plan"),
          t("payments.col.type"),
          t("payments.col.amount"),
          t("payments.col.method"),
          t("payments.col.date"),
          t("payments.col.status"),
          t("payments.col.action"),
        ]}
        rows={filterBySearch(payments, search).map((p) => [
          p.id,
          p.customer,
          p.plan || "—",
          p.type || "—",
          `${Number(p.amount).toLocaleString()} MMK`,
          translatePaymentMethod(p.method, t),
          p.date,
          <StatusBadge key={p.id} status={p.status} />,
          <div key={`act-${p.id}`} className="flex items-center gap-3">
            {!staff && p.status === "Pending" && (
              <Button
                variant="primary"
                size="sm"
                loading={confirmingId === p.id}
                onClick={() => handleConfirm(p.id)}
              >
                {confirmingId === p.id ? t("payments.confirming") : t("payments.confirm")}
              </Button>
            )}
            {(!staff || staff.permissions.includes("collectPayments")) && <IconButton
              variant="tertiary"
              size="sm"
              icon={<Pencil />}
              onClick={() => {
                onError("");
                setEditTarget(p);
              }}
              title={t("payments.edit")}
              aria-label={t("payments.editNamed", { id: p.id })}
            />}
            {!staff && <IconButton
              variant="tertiary"
              size="sm"
              icon={<Trash2 />}
              onClick={() => handleDelete(p)}
              disabled={deletingId === p.id}
              title={t("payments.delete")}
              aria-label={t("payments.deleteNamed", { id: p.id })}
            />}
          </div>,
        ])}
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
