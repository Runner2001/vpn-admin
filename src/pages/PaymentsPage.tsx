import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { api } from "../services/api";
import type { KeyDelivery, PaymentItem } from "../types";
import { filterBySearch } from "../utils/format";
import { Table } from "../components/ui/Table";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { Button } from "../components/ui/Button";
import { KeyDeliveryModal } from "../components/modals/KeyDeliveryModal";
import { EditPaymentModal } from "../components/modals/EditPaymentModal";

interface PaymentsPageProps {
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
  onNotice,
  onError,
  onAuthError,
}: PaymentsPageProps) {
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
        const list = await api.getPayments();
        if (!cancelled) setPayments(list);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(err instanceof Error ? err.message : "Failed to load payments");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey, onAuthError, onError]);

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
      onError(err instanceof Error ? err.message : "Failed to confirm payment");
    } finally {
      setConfirmingId(null);
    }
  }

  async function handleDelete(p: PaymentItem) {
    if (
      !window.confirm(
        `Delete payment #${p.id} (${p.customer} · ${Number(p.amount).toLocaleString()} MMK)?`
      )
    ) {
      return;
    }
    onError("");
    onNotice("");
    setDeletingId(p.id);
    try {
      await api.deletePayment(p.id);
      onNotice(`Payment #${p.id} deleted.`);
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to delete payment");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <LoadingCard label="Payments" />;

  return (
    <div className="space-y-5">
      <h3 className="font-semibold text-slate-800">Payment Management</h3>
      <Table
        columns={[
          "Payment ID",
          "Customer",
          "Plan",
          "Type",
          "Amount",
          "Method",
          "Date",
          "Status",
          "Action",
        ]}
        rows={filterBySearch(payments, search).map((p) => [
          p.id,
          p.customer,
          p.plan || "—",
          p.type || "—",
          `${Number(p.amount).toLocaleString()} MMK`,
          p.method,
          p.date,
          <StatusBadge key={p.id} status={p.status} />,
          <div key={`act-${p.id}`} className="flex items-center gap-3">
            {p.status === "Pending" && (
              <Button
                variant="primary"
                size="sm"
                loading={confirmingId === p.id}
                onClick={() => handleConfirm(p.id)}
              >
                {confirmingId === p.id ? "Confirming..." : "Confirm"}
              </Button>
            )}
            <button
              onClick={() => {
                onError("");
                setEditTarget(p);
              }}
              title="Edit payment"
              aria-label={`Edit payment #${p.id}`}
              className="text-gray-500 hover:text-[var(--color-text-link)]"
            >
              <Pencil size={15} />
            </button>
            <button
              onClick={() => handleDelete(p)}
              disabled={deletingId === p.id}
              title="Delete payment"
              aria-label={`Delete payment #${p.id}`}
              className="text-gray-500 hover:text-red-600 disabled:opacity-50"
            >
              <Trash2 size={15} />
            </button>
          </div>,
        ])}
      />

      {keyDelivery && (
        <KeyDeliveryModal delivery={keyDelivery} onClose={() => setKeyDelivery(null)} />
      )}

      {editTarget && (
        <EditPaymentModal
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
