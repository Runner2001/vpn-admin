import { useEffect, useState } from "react";
import { Package, Pencil, Plus, Trash2 } from "lucide-react";
import { deletePlan, listPlans } from "../services/api";
import type { PlanItem } from "../types";
import { filterBySearch } from "../utils/format";
import { LoadingCard } from "../components/ui/LoadingCard";
import { Button } from "../components/ui/Button";
import { IconButton } from "../components/ui/IconButton";
import { PlanModal } from "../components/modals/PlanModal";
import { useTranslation } from "../i18n/useTranslation";
import { translateError } from "../i18n/errorMessages";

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
  const { t } = useTranslation();
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [modal, setModal] = useState<null | { mode: "create" | "edit"; plan?: PlanItem }>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await listPlans();
        if (!cancelled) setPlans(list);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(translateError(err, "plans.loadFailed", t));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey, onAuthError, onError, t]);

  async function handleDelete(plan: PlanItem) {
    if (!window.confirm(t("plans.confirmDelete", { name: plan.name }))) return;
    onError("");
    onNotice("");
    setDeletingId(plan.id);
    try {
      await deletePlan(plan.id);
      onNotice(t("plans.deleted", { name: plan.name }));
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(translateError(err, "plans.deleteFailed", t));
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <LoadingCard label={t("nav.plans")} />;

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-slate-800">{t("plans.title")}</h3>
        <Button
          variant="primary"
          onClick={() => {
            onError("");
            setModal({ mode: "create" });
          }}
          leadingIcon={<Plus size={16} />}
        >
          {t("plans.create")}
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {filterBySearch(plans, search).map((plan) => (
          <div key={plan.id} className="bg-white border rounded-xl p-6 shadow-sm flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <Package className="text-[var(--color-text-link)]" size={28} />
              <div className="flex items-center gap-2">
                <IconButton
                  variant="tertiary"
                  size="sm"
                  icon={<Pencil />}
                  onClick={() => {
                    onError("");
                    setModal({ mode: "edit", plan });
                  }}
                  title={t("plans.edit")}
                  aria-label={t("plans.editNamed", { name: plan.name })}
                />
                <IconButton
                  variant="tertiary"
                  size="sm"
                  icon={<Trash2 />}
                  onClick={() => handleDelete(plan)}
                  disabled={deletingId === plan.id}
                  title={t("plans.delete")}
                  aria-label={t("plans.deleteNamed", { name: plan.name })}
                />
              </div>
            </div>

            <h3 className="font-bold text-xl mt-4">{plan.name}</h3>
            <p className="text-3xl font-bold mt-3">{Number(plan.price).toLocaleString()} MMK</p>
            <div className="text-sm text-gray-500 mt-4 space-y-2">
              <p>{t("plans.durationDays", { days: plan.duration })}</p>
              <p>
                {t("plans.dataLimitValue", {
                  data:
                    Number(plan.dataLimit) > 0
                      ? t("common.gb", { value: plan.dataLimit })
                      : t("common.unlimited"),
                })}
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
