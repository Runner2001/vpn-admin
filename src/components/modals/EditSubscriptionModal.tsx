import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { api } from "../../services/api";
import type { PlanItem, SubscriptionItem } from "../../types";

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
      await api.updateSubscription(subscription.id, {
        plan_id: Number(form.plan_id),
        startDate: form.startDate,
        expiryDate: form.expiryDate,
        status: form.status,
      });
      onSuccess(`Subscription #${subscription.id} updated.`);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to update subscription");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">
            Edit Subscription #{subscription.id} ({subscription.customer})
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
            id="edit-subscription-plan"
            label="Plan"
            required
            value={form.plan_id}
            onChange={(e) => setForm({ ...form, plan_id: e.target.value })}
          >
              <option value="">Select a plan</option>
              {plans.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.name} ({p.duration} days / {p.dataLimit > 0 ? `${p.dataLimit} GB` : "Unlimited"})
                </option>
              ))}
          </Select>

          <div className="grid grid-cols-2 gap-3">
            <Input
              id="edit-subscription-start-date"
              label="Start Date"
              required
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
            <Input
              id="edit-subscription-expiry-date"
              label="Expiry Date"
              required
              type="date"
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            />
          </div>

          <Select
            id="edit-subscription-status"
            label="Status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="expired">Expired</option>
              <option value="canceled">Revoked</option>
          </Select>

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
