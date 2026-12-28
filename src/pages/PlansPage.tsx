import { useEffect, useState } from "react";
import { Package, Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "../services/api";
import type { PlanItem } from "../types";
import { filterBySearch } from "../utils/format";
import { LoadingCard } from "../components/ui/LoadingCard";
import { Button } from "../components/ui/Button";
import { PlanModal } from "../components/modals/PlanModal";

interface PlansPageProps {
  search: string;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

/**
 * Displays VPN subscription plans and allows creating, editing, and deleting plans.
 */
export default function PlansPage({ search, onNotice, onError, onAuthError }: PlansPageProps) {
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [modal, setModal] = useState<null | { mode: "create" | "edit"; plan?: PlanItem }>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await api.getPlans();
        if (!cancelled) setPlans(list);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(err instanceof Error ? err.message : "Failed to load plans");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey, onAuthError, onError]);

  async function handleDelete(plan: PlanItem) {
    if (!window.confirm(`Delete plan "${plan.name}"? This cannot be undone.`)) return;
    onError("");
    onNotice("");
    setDeletingId(plan.id);
    try {
      await api.deletePlan(plan.id);
      onNotice(`Plan "${plan.name}" deleted.`);
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to delete plan");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <LoadingCard label="Plans" />;

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-slate-800">Subscription Plans</h3>
        <Button
          variant="primary"
          size="md"
          onClick={() => {
            onError("");
            setModal({ mode: "create" });
          }}
        >
          <Plus size={18} /> Create Plan
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {filterBySearch(plans, search).map((plan) => (
          <div key={plan.id} className="bg-white border rounded-xl p-6 shadow-sm flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <Package className="text-[var(--color-text-link)]" size={28} />
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onError("");
                    setModal({ mode: "edit", plan });
                  }}
                  title="Edit plan"
                  aria-label={`Edit ${plan.name}`}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-[var(--color-text-link)] hover:bg-[var(--color-action-primary-subtle)] transition"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => handleDelete(plan)}
                  disabled={deletingId === plan.id}
                  title="Delete plan"
                  aria-label={`Delete ${plan.name}`}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 disabled:opacity-50 transition"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <h3 className="font-bold text-xl mt-4">{plan.name}</h3>
            <p className="text-3xl font-bold mt-3">{Number(plan.price).toLocaleString()} MMK</p>
            <div className="text-sm text-gray-500 mt-4 space-y-2">
              <p>Duration: {plan.duration} days</p>
              <p>
                Data Limit: {Number(plan.dataLimit) > 0 ? `${plan.dataLimit} GB` : "Unlimited"}
              </p>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <PlanModal
          mode={modal.mode}
          plan={modal.plan}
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
