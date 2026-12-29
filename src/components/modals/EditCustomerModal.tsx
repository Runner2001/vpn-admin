import React, { useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { api } from "../../services/api";
import type { CustomerItem } from "../../types";

interface EditCustomerModalProps {
  customer: CustomerItem;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

/**
 * Modal for editing an existing customer's name, phone number, and status.
 */
export function EditCustomerModal({
  customer,
  onClose,
  onSuccess,
  onError,
}: EditCustomerModalProps) {
  const [form, setForm] = useState({
    full_name: customer.full_name,
    phone_number: customer.phone_number,
    status: customer.status === "Active" ? "Active" : "Inactive",
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onError("");
    setSubmitting(true);
    try {
      const updated = await api.updateCustomer(customer.customer_id, form);
      onSuccess(`Customer "${updated.full_name}" updated.`);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to update customer");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">Edit Customer #{customer.customer_id}</h3>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label="Close"
            onClick={onClose}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="edit-customer-name"
            label="Full Name"
            required
            type="text"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          />

          <Input
            id="edit-customer-phone"
            label="Phone Number"
            required
            type="text"
            value={form.phone_number}
            onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
          />

          <Select
            id="edit-customer-status"
            label="Status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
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
