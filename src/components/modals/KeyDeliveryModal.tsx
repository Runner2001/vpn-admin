import { useState } from "react";
import { Copy, X } from "lucide-react";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import type { KeyDelivery } from "../../types";
import { copyToClipboard } from "../../utils/format";
import { useTranslation } from "../../i18n/useTranslation";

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
  const { t } = useTranslation();
  const [accessCopyState, setAccessCopyState] = useState<"" | "copied" | "failed">("");
  const [usageCopyState, setUsageCopyState] = useState<"" | "copied" | "failed">("");

  async function handleCopy() {
    if (!delivery.accessUrl) return;
    const ok = await copyToClipboard(delivery.accessUrl);
    setAccessCopyState(ok ? "copied" : "failed");
    setTimeout(() => setAccessCopyState(""), 2000);
  }

  async function handleCopyUsage() {
    if (!delivery.usageUrl) return;
    const ok = await copyToClipboard(delivery.usageUrl);
    setUsageCopyState(ok ? "copied" : "failed");
    setTimeout(() => setUsageCopyState(""), 2000);
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-lg">
            {delivery.type === "Renewal"
              ? t("keyDelivery.renewalConfirmed")
              : t("keyDelivery.paymentConfirmed")}
          </h3>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label={t("common.close")}
            onClick={onClose}
          />
        </div>

        <p className="text-sm text-slate-600 mb-1">
          {t("keyDelivery.customer")}:{" "}
          <span className="font-medium">{delivery.customer || "—"}</span>
        </p>
        {delivery.server && (
          <p className="text-sm text-slate-600 mb-1">
            {t("keyDelivery.server")}: <span className="font-medium">{delivery.server}</span>
          </p>
        )}
        {delivery.expiresAt && (
          <p className="text-sm text-slate-600 mb-4">
            {t("keyDelivery.activeUntil")}:{" "}
            <span className="font-medium">{delivery.expiresAt}</span>
          </p>
        )}

        {delivery.simulated && (
          <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
            {t("keyDelivery.simulatedWarning")}
          </div>
        )}

        {delivery.accessUrl ? (
          <>
            <div className="flex gap-2 items-end">
              <Input
                id="key-delivery-access-link"
                label={t("keyDelivery.accessLink")}
                readOnly
                value={delivery.accessUrl}
                onFocus={(e) => e.currentTarget.select()}
                containerClassName="min-w-0 flex-1"
              />
              <Button
                variant="primary"
                onClick={handleCopy}
                className="shrink-0"
                leadingIcon={<Copy size={16} />}
              >
                {accessCopyState === "copied" ? t("common.copied") : t("common.copy")}
              </Button>
            </div>
            {accessCopyState === "failed" && (
              <p className="text-xs text-red-600 mt-2">{t("keyDelivery.copyFailed")}</p>
            )}
            <p className="text-xs text-slate-500 mt-3">
              {delivery.type === "Renewal"
                ? t("keyDelivery.help.renewal")
                : t("keyDelivery.help.new")}
            </p>
          </>
        ) : (
          <p className="text-sm text-slate-600">{t("keyDelivery.noAccessLink")}</p>
        )}

        {delivery.usageUrl && (
          <div className="mt-5 border-t pt-4">
            <div className="flex gap-2 items-end">
              <Input
                id="key-delivery-usage-link"
                label={t("keyDelivery.publicUsageLink")}
                readOnly
                value={delivery.usageUrl}
                onFocus={(e) => e.currentTarget.select()}
                containerClassName="min-w-0 flex-1"
              />
              <Button
                variant="primary"
                onClick={handleCopyUsage}
                className="shrink-0"
                leadingIcon={<Copy size={16} />}
              >
                {usageCopyState === "copied" ? t("common.copied") : t("common.copy")}
              </Button>
            </div>
            {usageCopyState === "failed" && (
              <p className="text-xs text-red-600 mt-2">{t("keyDelivery.copyFailed")}</p>
            )}
            <p className="text-xs text-slate-500 mt-2">{t("keyDelivery.usageLinkHelp")}</p>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-5">
          <Button variant="secondary" onClick={onClose}>
            {t("common.close")}
          </Button>
        </div>
      </div>
    </div>
  );
}
