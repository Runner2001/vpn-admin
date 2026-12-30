import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { listPlans, updateSubscription } from "../../services/api";
import type { PlanItem, SubscriptionItem } from "../../types";
import { useTranslation } from "../../i18n/useTranslation";
import { translateError } from "../../i18n/errorMessages";

interface EditSubscriptionModalProps {
  subscription: SubscriptionItem;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

/**
 * Modal for editing a subscription's plan, start/expiry dates, and status.
 */
export function EditSubscriptionModal({
  subscription,
  onClose,
  onSuccess,
  onError,
}: EditSubscriptionModalProps) {
  const { t } = useTranslation();
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [form, setForm] = useState({
    plan_id: subscription.planId ? String(subscription.planId) : "",
    startDate: subscription.startDate || "",
    expiryDate: subscription.expiryDate || "",
    status: subscription.rawStatus || "active",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await listPlans();
        if (!cancelled) setPlans(list);
      } catch (err: unknown) {
        if (!cancelled) onError(translateError(err, "editSubscription.loadPlansFailed", t));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [onError, t]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onError("");
    setSubmitting(true);
    try {
      await updateSubscription(subscription.id, {
        plan_id: Number(form.plan_id),
        startDate: form.startDate,
        expiryDate: form.expiryDate,
        status: form.status,
      });
      onSuccess(t("editSubscription.updated", { id: subscription.id }));
    } catch (err: unknown) {
      onError(translateError(err, "editSubscription.updateFailed", t));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">
            {t("editSubscription.title", {
              id: subscription.id,
              customer: subscription.customer,
            })}
          </h3>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label={t("common.close")}
            onClick={onClose}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            id="edit-subscription-plan"
            label={t("customerModal.plan")}
            required
            value={form.plan_id}
            onChange={(e) => setForm({ ...form, plan_id: e.target.value })}
          >
            <option value="">{t("common.selectPlan")}</option>
            {plans.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {t("common.planOption", {
                  name: p.name,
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
              id="edit-subscription-start-date"
              label={t("editSubscription.startDate")}
              required
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
            <Input
              id="edit-subscription-expiry-date"
              label={t("editSubscription.expiryDate")}
              required
              type="date"
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            />
          </div>

          <Select
            id="edit-subscription-status"
            label={t("common.status")}
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="active">{t("status.active")}</option>
            <option value="pending">{t("status.pending")}</option>
            <option value="expired">{t("status.expired")}</option>
            <option value="canceled">{t("status.revoked")}</option>
          </Select>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {submitting ? t("common.saving") : t("common.saveChanges")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
