import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { api } from "../../services/api";
import type { CustomerItem, PlanItem, ServerItem } from "../../types";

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
  const [form, setForm] = useState(EMPTY_FORM);
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [servers, setServers] = useState<ServerItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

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
          onError(err instanceof Error ? err.message : "Failed to load plans and servers");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mode, onError]);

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
        await api.renewCustomer(renewTarget.customer_id, payment);
        onSuccess(
          `Renewal for ${renewTarget.full_name} recorded. Confirm the payment in Payments to extend the key.`
        );
      } else {
        await api.createCustomer({
          full_name: form.full_name,
          phone_number: form.phone_number,
          server_id: Number(form.server_id),
          ...payment,
        });
        onSuccess(
          `${form.full_name} created. Confirm the payment in Payments to create the access key.`
        );
      }
    } catch (err: unknown) {
      onError(
        err instanceof Error
          ? err.message
          : mode === "renew"
          ? "Failed to create renewal"
          : "Failed to create customer"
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
            {mode === "renew" && renewTarget ? `Renew: ${renewTarget.full_name}` : "Add Customer"}
          </h3>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label="Close"
            onClick={onClose}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "new" &&
            (
              [
                ["full_name", "Full Name"],
                ["phone_number", "Phone Number"],
              ] as const
            ).map(([field, label]) => (
              <Input
                key={field}
                id={`customer-${field}`}
                label={label}
                required
                type="text"
                value={form[field]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              />
            ))}

          {mode === "new" && (
            <Select
              id="customer-server"
              label="Server"
              required
              value={form.server_id}
              onChange={(e) => setForm({ ...form, server_id: e.target.value })}
            >
              <option value="">Select a server</option>
              {servers.map((sv) => (
                <option key={sv.id} value={String(sv.id)}>
                  {sv.name}
                  {sv.simulated ? " (simulated)" : ""}
                  {sv.status === "Unreachable"
                    ? ": unreachable"
                    : sv.remainingGB != null
                    ? `: ${sv.remainingGB} GB left`
                    : ""}
                </option>
              ))}
            </Select>
          )}

          <Select
            id="customer-plan"
            label="Plan"
            required
            value={form.plan_id}
            onChange={(e) => handlePlanChange(e.target.value)}
          >
            <option value="">Select a plan</option>
            {plans.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.name}: {Number(p.price).toLocaleString()} MMK / {p.duration} days /{" "}
                {p.dataLimit > 0 ? `${p.dataLimit} GB` : "Unlimited"}
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-2 gap-3">
            <Input
              id="customer-amount"
              label="Amount (MMK)"
              required
              type="number"
              min="1"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
            <Select
              id="customer-method"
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

          <p className="text-xs text-gray-500">
            The payment is saved as Pending. The access key is created
            {mode === "renew" ? " (or extended)" : ""} when you confirm it in Payments.
          </p>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {submitting ? "Saving..." : mode === "renew" ? "Save Renewal" : "Save Customer"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
