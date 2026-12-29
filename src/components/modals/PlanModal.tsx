import React, { useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { api } from "../../services/api";
import type { PlanItem } from "../../types";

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
        const updated = await api.updatePlan(plan.id, payload);
        onSuccess(`Plan "${updated.name}" updated.`);
      } else {
        const created = await api.createPlan(payload);
        onSuccess(`Plan "${created?.name ?? form.name}" created.`);
      }
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to save plan");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">{mode === "edit" ? "Edit Plan" : "Create Plan"}</h3>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label="Close"
            onClick={onClose}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Plan name</label>
            <input
              required
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-2">Price (MMK)</label>
              <input
                required
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Duration (days)</label>
              <input
                required
                type="number"
                min="1"
                step="1"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Data limit (GB)</label>
            <input
              type="number"
              min="0"
              step="1"
              placeholder="0 = unlimited"
              value={form.dataLimit}
              onChange={(e) => setForm({ ...form, dataLimit: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
            />
            <p className="text-xs text-gray-500 mt-1">Leave empty or 0 for unlimited data.</p>
          </div>

          <div className="flex gap-3 pt-3">
            <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting} className="flex-1">
              {submitting ? "Saving..." : mode === "edit" ? "Update Plan" : "Save Plan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
