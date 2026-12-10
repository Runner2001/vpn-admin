import { CheckCircle, ShieldAlert, X } from "lucide-react";

/**
 * Dismissible success/error banner shown at the top of page content.
 */
export function AlertBanner({
  type,
  message,
  onDismiss,
}: {
  type: "success" | "error";
  message: string;
  onDismiss?: () => void;
}) {
  if (!message) return null;

  const isSuccess = type === "success";
  return (
    <div
      className={`p-4 rounded-xl border text-sm flex items-center justify-between gap-2 ${
        isSuccess
          ? "bg-green-50 border-green-200 text-green-700"
          : "bg-red-50 border-red-200 text-red-700"
      }`}
    >
      <span className="flex items-center gap-2">
        {isSuccess ? <CheckCircle size={18} className="shrink-0" /> : <ShieldAlert size={18} className="shrink-0" />}
        <span>{message}</span>
      </span>
      {onDismiss && (
        <button onClick={onDismiss} aria-label="Dismiss" className="shrink-0">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
