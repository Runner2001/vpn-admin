import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { api } from "../services/api";
import type { CustomerItem } from "../types";
import { Table } from "../components/ui/Table";
import { UsageCell } from "../components/ui/UsageCell";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { CustomerModal } from "../components/modals/CustomerModal";

interface CustomersPageProps {
  search: string;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

/**
 * Customer directory with live Outline usage per customer, Add Customer, and Renew actions.
 */
export default function CustomersPage({
  search,
  onNotice,
  onError,
  onAuthError,
}: CustomersPageProps) {
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [modal, setModal] = useState<null | { mode: "new" | "renew"; target: CustomerItem | null }>(
    null
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await api.getCustomers(search);
        if (!cancelled) setCustomers(list);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(err instanceof Error ? err.message : "Failed to load customers");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [search, refreshKey, onAuthError, onError]);

  if (loading) return <LoadingCard label="Customers" />;

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-slate-800">Customer Management</h3>
        <button
          onClick={() => {
            onError("");
            setModal({ mode: "new", target: null });
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm"
        >
          <Plus size={18} /> Add Customer
        </button>
      </div>

      <Table
        columns={["ID", "Name", "Phone", "Server", "Plan", "Expires", "Data", "Status", "Action"]}
        rows={customers.map((c) => [
          c.customer_id,
          c.full_name,
          c.phone_number,
          c.server_name || "—",
          c.plan_name || "—",
          c.expires_at || "—",
          <UsageCell
            key={`usage-${c.customer_id}`}
            used={c.used_gb}
            limit={c.limit_gb}
            remaining={c.remaining_gb}
          />,
          <StatusBadge key={c.customer_id} status={c.status} />,
          <button
            key={`renew-${c.customer_id}`}
            onClick={() => {
              onError("");
              setModal({ mode: "renew", target: c });
            }}
            className="text-blue-600 font-medium hover:underline"
          >
            Renew
          </button>,
        ])}
      />

      {modal && (
        <CustomerModal
          mode={modal.mode}
          renewTarget={modal.target}
          onClose={() => setModal(null)}
          onError={onError}
          onSuccess={(msg) => {
            onNotice(msg);
            setModal(null);
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}
