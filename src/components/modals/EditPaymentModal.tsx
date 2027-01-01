import React, { useEffect, useId, useState } from "react";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Modal } from "../ui/Modal";
import { Select } from "../ui/Select";
import { updateStaffPayment, type StaffPayment } from "../../infrastructure/http/staffDashboardClient";
import { api } from "../../services/api";
import type { PaymentItem, PlanItem } from "../../types";
import { useTranslation } from "../../i18n/useTranslation";
import { translateError } from "../../i18n/errorMessages";

interface EditPaymentModalProps {
  staffPayment?: StaffPayment;
  payment: PaymentItem;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

/**
 * Modal for editing a payment record's plan, amount, method, type, and status.
 */
export function EditPaymentModal({
  payment,
  staffPayment,
  onClose,
  onSuccess,
  onError,
}: EditPaymentModalProps) {
  const { t } = useTranslation();
  const formId = useId();
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [form, setForm] = useState({
    plan_id: payment.planId ? String(payment.planId) : "",
    amount: String(payment.amount),
    method: payment.method || "Cash",
    type: payment.type || "New",
    status: payment.rawStatus === "processing" ? "pending" : payment.rawStatus || "pending",
  });
  const [reference, setReference] = useState(staffPayment?.reference || "");
  const [submitting, setSubmitting] = useState(false);

  const methodOptions = [
    { value: "Cash", label: t("payments.method.cash") },
    { value: "Bank Transfer", label: t("payments.method.bankTransfer") },
    { value: "KBZPay", label: t("payments.method.kbzPay") },
    { value: "WavePay", label: t("payments.method.wavePay") },
  ];

  useEffect(() => {
    if (staffPayment) return;
    let cancelled = false;
    (async () => {
      try {
        const list = await api.getPlans();
        if (!cancelled) setPlans(list);
      } catch (err: unknown) {
        if (!cancelled) onError(translateError(err, "editSubscription.loadPlansFailed", t));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [onError, t, staffPayment]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onError("");
    setSubmitting(true);
    try {
      if (staffPayment) await updateStaffPayment(staffPayment.saleId, form.method, reference);
      else await api.updatePayment(payment.id, {
        plan_id: form.plan_id ? Number(form.plan_id) : null,
        amount: Number(form.amount),
        method: form.method,
        type: form.type,
        status: form.status,
      });
      onSuccess(t("editPayment.updated", { id: payment.id }));
    } catch (err: unknown) {
      onError(translateError(err, "editPayment.updateFailed", t));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={t("editPayment.title", { id: payment.id, customer: payment.customer })}
      busy={submitting}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" form={formId} variant="primary" loading={submitting}>
            {submitting ? t("common.saving") : t("common.saveChanges")}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="space-y-ds-4">
        {!staffPayment && <Select
          id="edit-payment-plan"
          label={t("customerModal.plan")}
          value={form.plan_id}
          onChange={(e) => setForm({ ...form, plan_id: e.target.value })}
        >
          <option value="">{t("editPayment.keepCurrent")}</option>
          {plans.map((p) => (
            <option key={p.id} value={String(p.id)}>
              {t("editPayment.planOption", {
                name: p.name,
                price: Number(p.price).toLocaleString(),
              })}
            </option>
          ))}
        </Select>}

        <div className="grid grid-cols-2 gap-ds-3">
          <Input
            id="edit-payment-amount"
            readOnly={Boolean(staffPayment)}
            label={t("customerModal.amount")}
            required
            type="number"
            min="1"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />
          <Select
            id="edit-payment-method"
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

        {staffPayment ? <Input label={t("staff.reference")} required maxLength={120} value={reference} onChange={e => setReference(e.target.value)} /> : <div className="grid grid-cols-2 gap-ds-3">
          <Select
            id="edit-payment-type"
            label={t("editPayment.type")}
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            <option value="New">{t("editPayment.typeNew")}</option>
            <option value="Renewal">{t("editPayment.typeRenewal")}</option>
          </Select>
          <Select
            id="edit-payment-status"
            label={t("common.status")}
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="pending">{t("status.pending")}</option>
            <option value="verified">{t("status.confirmed")}</option>
            <option value="failed">{t("status.failed")}</option>
            <option value="refunded">{t("status.refunded")}</option>
          </Select>
        </div>}
      </form>
    </Modal>
  );
}
