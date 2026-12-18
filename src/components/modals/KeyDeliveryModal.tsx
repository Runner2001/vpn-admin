import { useState } from "react";
import { Copy, X } from "lucide-react";
import type { KeyDelivery } from "../../types";
import { copyToClipboard } from "../../utils/format";

/**
 * Modal shown immediately after confirming a payment, displaying the customer's
 * Outline `ss://` access URL so the admin can copy and send it.
 */
export function KeyDeliveryModal({
  delivery,
  onClose,
}: {
  delivery: KeyDelivery;
  onClose: () => void;
}) {
  const [copyState, setCopyState] = useState<"" | "copied" | "failed">("");

  async function handleCopy() {
    if (!delivery.accessUrl) return;
    const ok = await copyToClipboard(delivery.accessUrl);
    setCopyState(ok ? "copied" : "failed");
    setTimeout(() => setCopyState(""), 2000);
  }

  async function handleCopyUsage() {
    if (!delivery.usageUrl) return;
    const ok = await copyToClipboard(delivery.usageUrl);
    setCopyState(ok ? "copied" : "failed");
    setTimeout(() => setCopyState(""), 2000);
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-lg">
            {delivery.type === "Renewal"
              ? "Renewal confirmed"
              : "Payment confirmed: access key created"}
          </h3>
          <button onClick={onClose} aria-label="Close">
            <X size={21} />
          </button>
        </div>

        <p className="text-sm text-slate-600 mb-1">
          Customer: <span className="font-medium">{delivery.customer || "—"}</span>
        </p>
        {delivery.server && (
          <p className="text-sm text-slate-600 mb-1">
            Server: <span className="font-medium">{delivery.server}</span>
          </p>
        )}
        {delivery.expiresAt && (
          <p className="text-sm text-slate-600 mb-4">
            Active until: <span className="font-medium">{delivery.expiresAt}</span>
          </p>
        )}

        {delivery.simulated && (
          <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
            Outline is not connected, so this is a simulated link and will not work.
          </div>
        )}

        {delivery.accessUrl ? (
          <>
            <label className="block text-sm font-medium mb-2">
              Access link to send to the customer
            </label>
            <div className="flex gap-2">
              <input
                readOnly
                value={delivery.accessUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 border rounded-lg px-3 py-2 text-sm font-mono bg-slate-50"
              />
              <button
                onClick={handleCopy}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm inline-flex items-center gap-2 shrink-0"
              >
                <Copy size={16} />
                {copyState === "copied" ? "Copied!" : "Copy"}
              </button>
            </div>
            {copyState === "failed" && (
              <p className="text-xs text-red-600 mt-2">
                Could not copy automatically. Click the box and press Ctrl+C.
              </p>
            )}
            <p className="text-xs text-slate-500 mt-3">
              The customer pastes this link into the Outline app (Add server) to connect.
              {delivery.type === "Renewal"
                ? " This is the same link they already use, so only resend it if they lost it."
                : ""}{" "}
              You can copy it again later from the Access Keys page.
            </p>
          </>
        ) : (
          <p className="text-sm text-slate-600">
            No access link is stored for this key. Open it in Outline Manager instead.
          </p>
        )}

        {delivery.usageUrl && (
          <div className="mt-5 border-t pt-4">
            <label className="block text-sm font-medium mb-2">Public usage link</label>
            <div className="flex gap-2">
              <input
                readOnly
                value={delivery.usageUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 border rounded-lg px-3 py-2 text-sm font-mono bg-slate-50"
              />
              <button
                onClick={handleCopyUsage}
                className="border border-blue-600 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg text-sm"
              >
                Copy
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              This link shows usage and connected devices without an account or password.
            </p>
          </div>
        )}

        <button onClick={onClose} className="mt-5 w-full border rounded-lg py-2">
          Close
        </button>
      </div>
    </div>
  );
}
