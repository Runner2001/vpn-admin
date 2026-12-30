import React, { useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { api } from "../../services/api";
import type { AccessKeyItem } from "../../types";
import { useTranslation } from "../../i18n/useTranslation";
import { translateError } from "../../i18n/errorMessages";

interface EditKeyModalProps {
  accessKey: AccessKeyItem;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

/**
 * Modal for renaming an active Outline access key and/or adjusting its data limit (GB).
 */
export function EditKeyModal({ accessKey, onClose, onSuccess, onError }: EditKeyModalProps) {
  const { t } = useTranslation();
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
      await api.updateKey(accessKey.id, {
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
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">
            {t("editKey.title", { id: accessKey.id, outlineId: accessKey.outlineKeyId })}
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

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {submitting ? t("editKey.updating") : t("common.saveChanges")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
