import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "../services/api";
import type { CustomerItem } from "../types";
import { Table } from "../components/ui/Table";
import { UsageCell } from "../components/ui/UsageCell";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { Button } from "../components/ui/Button";
import { CustomerModal } from "../components/modals/CustomerModal";
import { EditCustomerModal } from "../components/modals/EditCustomerModal";

interface CustomersPageProps {
  search: string;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

/**
 * Customer directory with live Outline usage, Add Customer, Renew, Edit, and Delete actions.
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
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [modal, setModal] = useState<null | { mode: "new" | "renew"; target: CustomerItem | null }>(
    null
  );
  const [editTarget, setEditTarget] = useState<CustomerItem | null>(null);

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

  async function handleDelete(c: CustomerItem) {
    if (
      !window.confirm(
        `Delete customer "${c.full_name}" and their subscription/payment history? This cannot be undone.`
      )
    ) {
      return;
    }
    onError("");
    onNotice("");
    setDeletingId(c.customer_id);
    try {
      await api.deleteCustomer(c.customer_id);
      onNotice(`Customer "${c.full_name}" deleted.`);
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to delete customer");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <LoadingCard label="Customers" />;

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-slate-800">Customer Management</h3>
        <Button
          variant="primary"
          size="md"
          onClick={() => {
            onError("");
            setModal({ mode: "new", target: null });
          }}
        >
          <Plus size={18} /> Add Customer
        </Button>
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
          <div key={`act-${c.customer_id}`} className="flex items-center gap-3">
            <Button
              variant="tertiary"
              size="sm"
              onClick={() => {
                onError("");
                setModal({ mode: "renew", target: c });
              }}
              className="text-[var(--color-text-link)]"
            >
              Renew
            </Button>
            <button
              onClick={() => {
                onError("");
                setEditTarget(c);
              }}
              title="Edit customer"
              aria-label={`Edit ${c.full_name}`}
              className="text-gray-500 hover:text-[var(--color-text-link)]"
            >
              <Pencil size={15} />
            </button>
            <button
              onClick={() => handleDelete(c)}
              disabled={deletingId === c.customer_id}
              title="Delete customer"
              aria-label={`Delete ${c.full_name}`}
              className="text-gray-500 hover:text-red-600 disabled:opacity-50"
            >
              <Trash2 size={15} />
            </button>
          </div>,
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

      {editTarget && (
        <EditCustomerModal
          customer={editTarget}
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
