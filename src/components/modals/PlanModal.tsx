import React, { useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { createPlan, updatePlan } from "../../services/api";
import type { PlanItem } from "../../types";
import { useTranslation } from "../../i18n/useTranslation";
import { translateError } from "../../i18n/errorMessages";

interface PlanModalProps {
  mode: "create" | "edit";
  plan?: PlanItem | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

/**
 * Modal for creating a new VPN subscription plan or editing an existing one.
 */
export function PlanModal({ mode, plan, onClose, onSuccess, onError }: PlanModalProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    name: plan?.name ?? "",
    price: plan != null ? String(plan.price) : "",
    duration: plan != null ? String(plan.duration) : "30",
    dataLimit: plan != null && plan.dataLimit > 0 ? String(plan.dataLimit) : "",
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onError("");
    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        price: Number(form.price),
        duration: Number(form.duration),
        dataLimit: Number(form.dataLimit || 0), // 0 = unlimited
      };

      if (mode === "edit" && plan) {
        const updated = await updatePlan(plan.id, payload);
        onSuccess(t("planModal.updated", { name: updated.name }));
      } else {
        const created = await createPlan(payload);
        onSuccess(t("planModal.created", { name: created?.name ?? form.name }));
      }
    } catch (err: unknown) {
      onError(translateError(err, "planModal.saveFailed", t));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">
            {mode === "edit" ? t("planModal.editTitle") : t("planModal.createTitle")}
          </h3>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label={t("common.close")}
            onClick={onClose}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="plan-name"
            label={t("planModal.name")}
            required
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              id="plan-price"
              label={t("planModal.price")}
              required
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <Input
              id="plan-duration"
              label={t("planModal.duration")}
              required
              type="number"
              min="1"
              step="1"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
          </div>

          <Input
            id="plan-data-limit"
            label={t("planModal.dataLimit")}
            type="number"
            min="0"
            step="1"
            placeholder={t("planModal.dataLimitPlaceholder")}
            value={form.dataLimit}
            onChange={(e) => setForm({ ...form, dataLimit: e.target.value })}
            helpText={t("planModal.dataLimitHelp")}
          />

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {submitting
                ? t("common.saving")
                : mode === "edit"
                  ? t("planModal.update")
                  : t("planModal.save")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
