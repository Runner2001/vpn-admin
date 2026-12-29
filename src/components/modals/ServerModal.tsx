import React, { useState } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { api } from "../../services/api";
import type { ServerItem } from "../../types";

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
        onSuccess(`Server "${form.name.trim()}" added.`);
      } else if (server?.id != null) {
        await api.updateServer(server.id, {
          name: form.name.trim(),
          purchasedGB,
          resetDay,
          // Blank = keep saved URL; filled = tested first, saved only if reachable
          ...(form.apiUrl.trim() ? { apiUrl: form.apiUrl.trim() } : {}),
        });
        onSuccess("Server updated.");
      }
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to save server");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">
            {mode === "add" ? "Add Outline Server" : "Edit Server"}
          </h3>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label="Close"
            onClick={onClose}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Server name</label>
            <input
              required
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Outline Server Singapore"
              className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Management API URL</label>
            <input
              required={mode === "add"}
              type="password"
              autoComplete="off"
              value={form.apiUrl}
              onChange={(e) => setForm({ ...form, apiUrl: e.target.value })}
              placeholder={
                mode === "add" ? "https://IP:PORT/SECRET" : "Leave blank to keep the saved URL"
              }
              className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)] font-mono text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              Secret. It is saved in your private Firestore database, which only the admins in
              firestore.rules can read. It is never shown again here.
            </p>
          </div>

          {/* Outline uses a self-signed certificate; each browser must accept it once. */}
          <div className="text-xs bg-blue-50 border border-blue-200 text-blue-800 rounded-lg p-3 space-y-2">
            <p>
              First time on this browser? Outline uses a self-signed certificate, so open the server
              once and accept the browser warning. Then press Save.
            </p>
            <button
              type="button"
              disabled={!/^https:\/\/[^/\s]+/.test(form.apiUrl.trim())}
              onClick={() => {
                const u = form.apiUrl.trim().replace(/\/+$/, "");
                window.open(`${u}/server`, "_blank", "noopener,noreferrer");
              }}
              className="font-medium underline disabled:opacity-50 disabled:no-underline"
            >
              Open server to trust its certificate
            </button>
            {mode === "edit" && server?.trustUrl && (
              <button
                type="button"
                onClick={() => window.open(server.trustUrl!, "_blank", "noopener,noreferrer")}
                className="font-medium underline"
              >
                Open saved server to trust its certificate
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-2">Purchased data (GB)</label>
              <input
                type="number"
                min="0"
                step="any"
                value={form.purchasedGB}
                onChange={(e) => setForm({ ...form, purchasedGB: e.target.value })}
                placeholder="e.g. 1000"
                className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Resets on day</label>
              <input
                type="number"
                min="1"
                max="31"
                step="1"
                value={form.resetDay}
                onChange={(e) => setForm({ ...form, resetDay: e.target.value })}
                placeholder="1 to 31"
                className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
              />
            </div>
          </div>

          <p className="text-xs text-gray-500">
            {mode === "add"
              ? "The dashboard connects to the server first and only saves it if the connection works."
              : "If you fill in the URL, the dashboard connects with it first and saves it only if it works."}
          </p>

          <div className="flex gap-3 pt-3">
            <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting} className="flex-1">
              {submitting
                ? mode === "add"
                  ? "Connecting..."
                  : "Saving..."
                : mode === "add"
                ? "Add Server"
                : "Save"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
