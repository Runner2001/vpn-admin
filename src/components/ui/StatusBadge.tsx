import { useTranslation } from "../../i18n/useTranslation";
import { translateStatus } from "../../i18n/labels";

const STATUS_STYLES: Record<string, string> = {
  Active: "bg-green-100 text-green-700",
  Confirmed: "bg-green-100 text-green-700",
  Open: "bg-blue-100 text-blue-700",
  Resolved: "bg-green-100 text-green-700",
  Connected: "bg-green-100 text-green-700",
  Disconnected: "bg-gray-100 text-gray-600",
  "Expiring Soon": "bg-yellow-100 text-yellow-700",
  Pending: "bg-yellow-100 text-yellow-700",
  Expired: "bg-red-100 text-red-700",
  Inactive: "bg-gray-100 text-gray-600",
  Revoked: "bg-red-100 text-red-700",
  Failed: "bg-red-100 text-red-700",
  Refunded: "bg-gray-100 text-gray-600",
  Unlinked: "bg-yellow-100 text-yellow-700",
  Missing: "bg-red-100 text-red-700",
  Online: "bg-green-100 text-green-700",
  Unreachable: "bg-red-100 text-red-700",
  Simulated: "bg-yellow-100 text-yellow-700",
  Disabled: "bg-gray-100 text-gray-600",
};

/**
 * Color-coded status pill used across tables and server cards.
 * Displays a localized label when the status is a known canonical UI status;
 * the underlying canonical value is never altered.
 */
export function StatusBadge({ status }: { status: string }) {
  const { t } = useTranslation();
  const canonicalKey =
    Object.keys(STATUS_STYLES).find(
      (key) => key.toLowerCase() === status.trim().toLowerCase(),
    ) ?? status;

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
        STATUS_STYLES[canonicalKey] || "bg-gray-100 text-gray-600"
      }`}
    >
      {translateStatus(status, t)}
    </span>
  );
}
