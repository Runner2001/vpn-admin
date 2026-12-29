import React, { useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { api } from "../../services/api";
import type { AccessKeyItem } from "../../types";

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
      onSuccess(`Access key #${accessKey.id} updated on Outline server.`);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to update access key");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">
            Edit Key #{accessKey.id} (Outline #{accessKey.outlineKeyId})
          </h3>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label="Close"
            onClick={onClose}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="edit-key-name"
            label="Key Name (in Outline)"
            required
            type="text"
            value={form.keyName}
            onChange={(e) => setForm({ ...form, keyName: e.target.value })}
          />

          <Input
            id="edit-key-data-limit"
            label="Data Limit (GB)"
            type="number"
            min="0"
            step="any"
            value={form.dataLimitGB}
            onChange={(e) => setForm({ ...form, dataLimitGB: e.target.value })}
            helpText="Set to 0 for unlimited data. Updates the live limit on the Outline server."
          />

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {submitting ? "Updating..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
