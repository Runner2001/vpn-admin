import React, { useId, useState } from "react";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Modal } from "../ui/Modal";
import { Select } from "../ui/Select";
import { updateStaffCustomer } from "../../infrastructure/http/staffDashboardClient";
import { updateCustomer } from "../../services/api";
import type { CustomerItem } from "../../types";
import { useTranslation } from "../../i18n/useTranslation";
import { translateError } from "../../i18n/errorMessages";

interface EditCustomerModalProps {
  staff?: boolean;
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
  staff = false,
  onClose,
  onSuccess,
  onError,
}: EditCustomerModalProps) {
  const { t } = useTranslation();
  const formId = useId();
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
      const updated = staff ? await updateStaffCustomer(customer.customer_id, form) : await updateCustomer(customer.customer_id, form);
      onSuccess(t("editCustomer.updated", { name: updated.full_name }));
    } catch (err: unknown) {
      onError(translateError(err, "editCustomer.failed", t));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={t("editCustomer.title", { id: customer.customer_id })}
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

        {!staff && <Select
          id="edit-customer-status"
          label={t("common.status")}
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
        >
          <option value="Active">{t("status.active")}</option>
          <option value="Inactive">{t("status.inactive")}</option>
        </Select>}
      </form>
    </Modal>
  );
}
