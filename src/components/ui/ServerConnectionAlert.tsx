import { AlertTriangle, ExternalLink, RefreshCw } from "lucide-react";
import type { ServerItem } from "../../types";

interface ServerConnectionAlertProps {
  servers: ServerItem[];
  onRetry: () => void;
}

/**
 * Shown when one or more active Outline servers cannot be reached.
 *
 * The most common cause is the server's self-signed certificate: browsers block
 * the request with ERR_CERT_AUTHORITY_INVALID until the admin opens the server
 * once in that browser profile and accepts the warning. JavaScript cannot read
 * or bypass that error, so this banner gives the admin the two actions that help:
 * open the server to trust it, then retry.
 */
export function ServerConnectionAlert({ servers, onRetry }: ServerConnectionAlertProps) {
  const unreachable = servers.filter((s) => s.active && s.status === "Unreachable");
  if (unreachable.length === 0) return null;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 sm:p-5 space-y-3">
      <div className="flex items-start gap-3">
        <AlertTriangle size={20} className="mt-0.5 shrink-0 text-amber-600" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-900">
            Cannot reach{" "}
            {unreachable.length === 1
              ? `"${unreachable[0].name}"`
              : `${unreachable.length} Outline servers`}
          </p>
          <p className="text-sm text-amber-800">
            This is usually the Outline server&apos;s self-signed certificate. In{" "}
            <strong>this browser</strong>, open the server once, accept the certificate warning,
            then come back and press Retry.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {unreachable.map((server) =>
          server.trustUrl ? (
            <button
              key={`trust-${server.id}`}
              type="button"
              onClick={() => window.open(server.trustUrl!, "_blank", "noopener,noreferrer")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm font-medium text-amber-900 hover:bg-amber-100"
            >
              <ExternalLink size={14} />
              Open {server.name} to trust its certificate
            </button>
          ) : null
        )}
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-700"
        >
          <RefreshCw size={14} />
          Retry connection
        </button>
      </div>

      <p className="text-xs text-amber-700">
        A 404 or JSON page after you accept the warning is fine — only the certificate warning
        matters. Every browser profile needs this once. If it still fails, the server may be
        offline or its management port blocked.
      </p>

      {unreachable.some((s) => s.error) && (
        <details className="text-xs text-amber-800">
          <summary className="cursor-pointer select-none">Show connection details</summary>
          <div className="mt-2 space-y-1">
            {unreachable.map((s) =>
              s.error ? (
                <p key={`err-${s.id}`}>
                  <span className="font-medium">{s.name}:</span> {s.error}
                </p>
              ) : null
            )}
          </div>
        </details>
      )}
    </div>
  );
}
