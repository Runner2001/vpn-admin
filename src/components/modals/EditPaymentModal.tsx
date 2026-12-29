import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { api } from "../../services/api";
import type { PaymentItem, PlanItem } from "../../types";

interface EditPaymentModalProps {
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
  onClose,
  onSuccess,
  onError,
}: EditPaymentModalProps) {
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [form, setForm] = useState({
    plan_id: payment.planId ? String(payment.planId) : "",
    amount: String(payment.amount),
    method: payment.method || "Cash",
    type: payment.type || "New",
    status: payment.rawStatus === "processing" ? "pending" : payment.rawStatus || "pending",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await api.getPlans();
        if (!cancelled) setPlans(list);
      } catch (err: unknown) {
        if (!cancelled) onError(err instanceof Error ? err.message : "Failed to load plans");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [onError]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onError("");
    setSubmitting(true);
    try {
      await api.updatePayment(payment.id, {
        plan_id: form.plan_id ? Number(form.plan_id) : null,
        amount: Number(form.amount),
        method: form.method,
        type: form.type,
        status: form.status,
      });
      onSuccess(`Payment #${payment.id} updated.`);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to update payment");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">
            Edit Payment #{payment.id} ({payment.customer})
          </h3>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label="Close"
            onClick={onClose}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            id="edit-payment-plan"
            label="Plan"
            value={form.plan_id}
            onChange={(e) => setForm({ ...form, plan_id: e.target.value })}
          >
              <option value="">Keep current / none</option>
              {plans.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.name} ({Number(p.price).toLocaleString()} MMK)
                </option>
              ))}
          </Select>

          <div className="grid grid-cols-2 gap-3">
            <Input
              id="edit-payment-amount"
              label="Amount (MMK)"
              required
              type="number"
              min="1"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
            <Select
              id="edit-payment-method"
              label="Method"
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value })}
            >
                {["Cash", "Bank Transfer", "KBZPay", "WavePay"].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Select
              id="edit-payment-type"
              label="Type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
                <option value="New">New</option>
                <option value="Renewal">Renewal</option>
            </Select>
            <Select
              id="edit-payment-status"
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
                <option value="pending">Pending</option>
                <option value="verified">Confirmed</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {submitting ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
