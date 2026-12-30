import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { api, createCustomer, renewCustomer } from "../../services/api";
import type { CustomerItem, PlanItem, ServerItem } from "../../types";
import { useTranslation } from "../../i18n/useTranslation";
import { translateError } from "../../i18n/errorMessages";

interface CustomerModalProps {
  mode: "new" | "renew";
  renewTarget: CustomerItem | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

const EMPTY_FORM = {
  full_name: "",
  phone_number: "",
  plan_id: "",
  amount: "",
  method: "Cash",
  server_id: "",
};

/**
 * Modal for creating a new customer (with initial subscription + pending payment)
 * or recording a renewal payment for an existing customer.
 */
export function CustomerModal({
  mode,
  renewTarget,
  onClose,
  onSuccess,
  onError,
}: CustomerModalProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState(EMPTY_FORM);
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [servers, setServers] = useState<ServerItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const methodOptions = [
    { value: "Cash", label: t("payments.method.cash") },
    { value: "Bank Transfer", label: t("payments.method.bankTransfer") },
    { value: "KBZPay", label: t("payments.method.kbzPay") },
    { value: "WavePay", label: t("payments.method.wavePay") },
  ];

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [planList, serverList] = await Promise.all([
          api.getPlans(),
          mode === "new" ? api.getServers() : Promise.resolve([] as ServerItem[]),
        ]);
        if (cancelled) return;
        setPlans(planList);

        const usable = serverList.filter((sv) => sv.active);
        setServers(usable);

        // Pre-select the active server with the most remaining data
        const best = [...usable].sort((a, b) => (b.remainingGB ?? -1) - (a.remainingGB ?? -1))[0];
        if (best) {
          setForm((f) => ({ ...f, server_id: String(best.id) }));
        }
      } catch (err: unknown) {
        if (!cancelled) {
          onError(translateError(err, "customerModal.loadFailed", t));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mode, onError, t]);

  // Picking a plan pre-fills the amount with the plan price (still editable)
  function handlePlanChange(planId: string) {
    const plan = plans.find((p) => String(p.id) === planId);
    setForm((f) => ({
      ...f,
      plan_id: planId,
      amount: plan ? String(plan.price) : f.amount,
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onError("");
    setSubmitting(true);
    try {
      const payment = {
        plan_id: Number(form.plan_id),
        amount: Number(form.amount),
        method: form.method,
      };

      if (mode === "renew" && renewTarget) {
        await renewCustomer(renewTarget.customer_id, payment);
        onSuccess(t("customerModal.renewalRecorded", { name: renewTarget.full_name }));
      } else {
        await createCustomer({
          full_name: form.full_name,
          phone_number: form.phone_number,
          server_id: Number(form.server_id),
          ...payment,
        });
        onSuccess(t("customerModal.created", { name: form.full_name }));
      }
    } catch (err: unknown) {
      onError(
        translateError(
          err,
          mode === "renew" ? "customerModal.renewFailed" : "customerModal.createFailed",
          t,
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">
            {mode === "renew" && renewTarget
              ? t("customerModal.renewTitle", { name: renewTarget.full_name })
              : t("customerModal.addTitle")}
          </h3>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label={t("common.close")}
            onClick={onClose}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "new" &&
            (
              [
                ["full_name", "customerModal.fullName"],
                ["phone_number", "customerModal.phoneNumber"],
              ] as const
            ).map(([field, labelKey]) => (
              <Input
                key={field}
                id={`customer-${field}`}
                label={t(labelKey)}
                required
                type="text"
                value={form[field]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              />
            ))}

          {mode === "new" && (
            <Select
              id="customer-server"
              label={t("customerModal.server")}
              required
              value={form.server_id}
              onChange={(e) => setForm({ ...form, server_id: e.target.value })}
            >
              <option value="">{t("common.selectServer")}</option>
              {servers.map((sv) => (
                <option key={sv.id} value={String(sv.id)}>
                  {sv.simulated
                    ? t("customerModal.serverSimulated", { name: sv.name })
                    : sv.status === "Unreachable"
                      ? t("customerModal.serverUnreachable", { name: sv.name })
                      : sv.remainingGB != null
                        ? t("customerModal.serverRemaining", {
                            name: sv.name,
                            gb: sv.remainingGB,
                          })
                        : sv.name}
                </option>
              ))}
            </Select>
          )}

          <Select
            id="customer-plan"
            label={t("customerModal.plan")}
            required
            value={form.plan_id}
            onChange={(e) => handlePlanChange(e.target.value)}
          >
            <option value="">{t("common.selectPlan")}</option>
            {plans.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {t("common.planOptionPrice", {
                  name: p.name,
                  price: Number(p.price).toLocaleString(),
                  days: p.duration,
                  data:
                    p.dataLimit > 0
                      ? t("common.gb", { value: p.dataLimit })
                      : t("common.unlimited"),
                })}
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-2 gap-3">
            <Input
              id="customer-amount"
              label={t("customerModal.amount")}
              required
              type="number"
              min="1"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
            <Select
              id="customer-method"
              label={t("customerModal.method")}
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value })}
            >
              {methodOptions.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </Select>
          </div>

          <p className="text-xs text-gray-500">
            {mode === "renew"
              ? t("customerModal.pendingNote.renew")
              : t("customerModal.pendingNote.new")}
          </p>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {submitting
                ? t("common.saving")
                : mode === "renew"
                  ? t("customerModal.saveRenewal")
                  : t("customerModal.saveCustomer")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
