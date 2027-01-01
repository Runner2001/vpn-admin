import React, { useId, useState } from "react";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Modal } from "../ui/Modal";
import { updateStaffKey } from "../../infrastructure/http/staffDashboardClient";
import { api } from "../../services/api";
import type { AccessKeyItem } from "../../types";
import { useTranslation } from "../../i18n/useTranslation";
import { translateError } from "../../i18n/errorMessages";

interface EditKeyModalProps {
  staff?: boolean;
  accessKey: AccessKeyItem;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

/**
 * Modal for renaming an active Outline access key and/or adjusting its data limit (GB).
 */
export function EditKeyModal({ accessKey, onClose, onSuccess, onError, staff }: EditKeyModalProps) {
  const { t } = useTranslation();
  const formId = useId();
  const [form, setForm] = useState({
    keyName: accessKey.keyName || accessKey.customer || "",
    dataLimitGB: accessKey.dataLimitGB != null ? String(accessKey.dataLimitGB) : "0",
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onError("");
    setSubmitting(true);
    try {
      await (staff ? updateStaffKey : api.updateKey)(accessKey.id, {
        keyName: form.keyName.trim(),
        dataLimitGB: Number(form.dataLimitGB || 0),
      });
      onSuccess(t("editKey.updated", { id: accessKey.id }));
    } catch (err: unknown) {
      onError(translateError(err, "editKey.updateFailed", t));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={t("editKey.title", { id: accessKey.id, outlineId: accessKey.outlineKeyId })}
      busy={submitting}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" form={formId} variant="primary" loading={submitting}>
            {submitting ? t("editKey.updating") : t("common.saveChanges")}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="space-y-ds-4">
        <Input
          id="edit-key-name"
          label={t("editKey.keyName")}
          required
          type="text"
          value={form.keyName}
          onChange={(e) => setForm({ ...form, keyName: e.target.value })}
        />

        <Input
          id="edit-key-data-limit"
          label={t("editKey.dataLimit")}
          type="number"
          min="0"
          step="any"
          value={form.dataLimitGB}
          onChange={(e) => setForm({ ...form, dataLimitGB: e.target.value })}
          helpText={t("editKey.dataLimitHelp")}
        />
      </form>
    </Modal>
  );
}
