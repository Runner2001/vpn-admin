import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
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
          <div>
            <label className="block text-sm font-medium mb-2">Plan</label>
            <select
              value={form.plan_id}
              onChange={(e) => setForm({ ...form, plan_id: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)] bg-white"
            >
              <option value="">Keep current / none</option>
              {plans.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.name} ({Number(p.price).toLocaleString()} MMK)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-2">Amount (MMK)</label>
              <input
                required
                type="number"
                min="1"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Method</label>
              <select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)] bg-white"
              >
                {["Cash", "Bank Transfer", "KBZPay", "WavePay"].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-2">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)] bg-white"
              >
                <option value="New">New</option>
                <option value="Renewal">Renewal</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)] bg-white"
              >
                <option value="pending">Pending</option>
                <option value="verified">Confirmed</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-3">
            <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting} className="flex-1">
              {submitting ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
