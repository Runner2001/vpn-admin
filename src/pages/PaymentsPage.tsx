import { useEffect, useState } from "react";
import { api } from "../services/api";
import type { KeyDelivery, PaymentItem } from "../types";
import { filterBySearch } from "../utils/format";
import { Table } from "../components/ui/Table";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { KeyDeliveryModal } from "../components/modals/KeyDeliveryModal";

interface PaymentsPageProps {
  search: string;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

/**
 * Payment history and confirmation workflow.
 * Confirming a pending payment provisions or extends the customer's Outline key
 * and opens `KeyDeliveryModal` with the `ss://` link.
 */
export default function PaymentsPage({ search, onError, onAuthError }: PaymentsPageProps) {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [confirmingId, setConfirmingId] = useState<string | number | null>(null);
  const [keyDelivery, setKeyDelivery] = useState<KeyDelivery | null>(null);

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
      setKeyDelivery({
        server: result?.server,
        customer: result?.customer,
        type: result?.type,
        accessUrl: result?.access_url ?? null,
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
          p.status === "Pending" ? (
            <button
              key={`btn-${p.id}`}
              disabled={confirmingId === p.id}
              onClick={() => handleConfirm(p.id)}
              className="text-blue-600 font-medium hover:underline disabled:opacity-50"
            >
              {confirmingId === p.id ? "Confirming..." : "Confirm"}
            </button>
          ) : (
            "—"
          ),
        ])}
      />

      {keyDelivery && (
        <KeyDeliveryModal delivery={keyDelivery} onClose={() => setKeyDelivery(null)} />
      )}
    </div>
  );
}
