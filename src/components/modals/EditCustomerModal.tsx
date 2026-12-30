import React, { useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { updateCustomer } from "../../services/api";
import type { CustomerItem } from "../../types";
import { useTranslation } from "../../i18n/useTranslation";
import { translateError } from "../../i18n/errorMessages";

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
  const { t } = useTranslation();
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
      const updated = await updateCustomer(customer.customer_id, form);
      onSuccess(t("editCustomer.updated", { name: updated.full_name }));
    } catch (err: unknown) {
      onError(translateError(err, "editCustomer.failed", t));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">
            {t("editCustomer.title", { id: customer.customer_id })}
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
            id="edit-customer-name"
            label={t("customerModal.fullName")}
            required
            type="text"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          />

          <Input
            id="edit-customer-phone"
            label={t("customerModal.phoneNumber")}
            required
            type="text"
            value={form.phone_number}
            onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
          />

          <Select
            id="edit-customer-status"
            label={t("common.status")}
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="Active">{t("status.active")}</option>
            <option value="Inactive">{t("status.inactive")}</option>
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
