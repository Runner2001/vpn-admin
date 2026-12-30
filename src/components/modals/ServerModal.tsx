import React, { useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { api } from "../../services/api";
import type { ServerItem } from "../../types";
import { useTranslation } from "../../i18n/useTranslation";
import { translateError } from "../../i18n/errorMessages";

interface ServerModalProps {
  mode: "add" | "edit";
  server?: ServerItem | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

/**
 * Modal for adding a new Outline server or editing an existing one.
 * Includes a helper link so admins can trust the server's self-signed TLS certificate in their browser.
 */
export function ServerModal({ mode, server, onClose, onSuccess, onError }: ServerModalProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    name: server?.name ?? "",
    apiUrl: "",
    purchasedGB: server?.purchasedGB != null ? String(server.purchasedGB) : "",
    resetDay: server?.resetDay != null ? String(server.resetDay) : "",
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onError("");
    setSubmitting(true);
    try {
      const purchasedGB = form.purchasedGB === "" ? null : Number(form.purchasedGB);
      const resetDay = form.resetDay === "" ? null : Number(form.resetDay);

      if (mode === "add") {
        await api.createServer({
          name: form.name.trim(),
          apiUrl: form.apiUrl.trim(),
          purchasedGB,
          resetDay,
        });
        onSuccess(t("serverModal.added", { name: form.name.trim() }));
      } else if (server?.id != null) {
        await api.updateServer(server.id, {
          name: form.name.trim(),
          purchasedGB,
          resetDay,
          // Blank = keep saved URL; filled = tested first, saved only if reachable
          ...(form.apiUrl.trim() ? { apiUrl: form.apiUrl.trim() } : {}),
        });
        onSuccess(t("serverModal.updated"));
      }
    } catch (err: unknown) {
      onError(translateError(err, "serverModal.saveFailed", t));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">
            {mode === "add" ? t("serverModal.addTitle") : t("serverModal.editTitle")}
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
            id="server-name"
            label={t("serverModal.name")}
            required
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder={t("serverModal.namePlaceholder")}
          />

          <Input
            id="server-management-api-url"
            label={t("serverModal.apiUrl")}
            required={mode === "add"}
            type="password"
            autoComplete="off"
            value={form.apiUrl}
            onChange={(e) => setForm({ ...form, apiUrl: e.target.value })}
            placeholder={
              mode === "add"
                ? t("serverModal.apiUrlPlaceholder.add")
                : t("serverModal.apiUrlPlaceholder.edit")
            }
            helpText={t("serverModal.apiUrlHelp")}
          />

          {/* Outline uses a self-signed certificate; each browser must accept it once. */}
          <div className="text-xs bg-blue-50 border border-blue-200 text-blue-800 rounded-lg p-3 space-y-2">
            <p>{t("serverModal.trustHint")}</p>
            <button
              type="button"
              disabled={!/^https:\/\/[^/\s]+/.test(form.apiUrl.trim())}
              onClick={() => {
                const u = form.apiUrl.trim().replace(/\/+$/, "");
                window.open(`${u}/server`, "_blank", "noopener,noreferrer");
              }}
              className="font-medium underline disabled:opacity-50 disabled:no-underline"
            >
              {t("serverModal.openTrust")}
            </button>
            {mode === "edit" && server?.trustUrl && (
              <button
                type="button"
                onClick={() => window.open(server.trustUrl!, "_blank", "noopener,noreferrer")}
                className="font-medium underline"
              >
                {t("serverModal.openSavedTrust")}
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              id="server-purchased-data"
              label={t("serverModal.purchasedData")}
              type="number"
              min="0"
              step="any"
              value={form.purchasedGB}
              onChange={(e) => setForm({ ...form, purchasedGB: e.target.value })}
              placeholder={t("serverModal.purchasedPlaceholder")}
            />
            <Input
              id="server-reset-day"
              label={t("serverModal.resetDay")}
              type="number"
              min="1"
              max="31"
              step="1"
              value={form.resetDay}
              onChange={(e) => setForm({ ...form, resetDay: e.target.value })}
              placeholder={t("serverModal.resetPlaceholder")}
            />
          </div>

          <p className="text-xs text-gray-500">
            {mode === "add" ? t("serverModal.note.add") : t("serverModal.note.edit")}
          </p>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {submitting
                ? mode === "add"
                  ? t("serverModal.connecting")
                  : t("common.saving")
                : mode === "add"
                  ? t("serverModal.add")
                  : t("common.save")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
