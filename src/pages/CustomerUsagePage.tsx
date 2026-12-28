import { useEffect, useState } from "react";
import { Wifi } from "lucide-react";
import type { PublicUsageResponse } from "../types";

export default function CustomerUsagePage({ token }: { token: string }) {
  const workerUrl = String(import.meta.env.VITE_USAGE_WORKER_URL || "").replace(/\/+$/, "");
  const [data, setData] = useState<PublicUsageResponse | null>(null);
  const [error, setError] = useState(workerUrl ? "" : "Usage service is not configured.");
  const [loading, setLoading] = useState(Boolean(workerUrl));

  useEffect(() => {
    if (!workerUrl) return;

    const controller = new AbortController();
    (async () => {
      try {
        const response = await fetch(`${workerUrl}/usage/${encodeURIComponent(token)}`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        const body = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(body?.error || "This usage link is invalid or no longer active.");
        }
        setData(body as PublicUsageResponse);
      } catch (err: unknown) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          setError(err instanceof Error ? err.message : "Could not load usage.");
        }
      } finally {
        setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [token, workerUrl]);

  const formatGB = (value: number | null) =>
    value == null ? "Unknown" : `${value.toFixed(2).replace(/\.?0+$/, "")} GB`;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="rounded-xl bg-[var(--color-action-primary-default)] p-2.5 text-white">
            <Wifi size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold">My VPN Usage</h1>
            <p className="text-sm text-slate-500">No sign-in required</p>
          </div>
        </div>

        {loading && (
          <div className="rounded-2xl bg-slate-50 p-8 text-center text-sm text-slate-500">
            Loading your usage...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
            <p className="font-semibold">Usage unavailable</p>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        )}

        {!loading && data && (
          <div className="space-y-4">
            <div className={`rounded-2xl p-4 ${data.status === "Active" ? "bg-emerald-50" : "bg-amber-50"}`}>
              <p className="text-sm text-slate-500">Subscription status</p>
              <p className={`mt-1 text-lg font-bold ${data.status === "Active" ? "text-emerald-700" : "text-amber-700"}`}>
                {data.status === "Active" ? "Active" : data.status}
              </p>
              {data.expiryDate && (
                <p className="mt-1 text-sm text-slate-600">
                  Ends {new Date(data.expiryDate).toLocaleDateString()}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-sm text-slate-500">Used</p>
                <p className="mt-1 text-2xl font-bold">{formatGB(data.usedGB)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-sm text-slate-500">Remaining</p>
                <p className="mt-1 text-2xl font-bold">{formatGB(data.remainingGB)}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-sm text-slate-500">Data limit</p>
                <p className="mt-1 text-lg font-bold">{formatGB(data.limitGB)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-sm text-slate-500">Peak devices</p>
                <p className="mt-1 text-lg font-bold">{data.peakDevices ?? "Unknown"}</p>
              </div>
            </div>

            {data.lastSeen && (
              <p className="text-center text-xs text-slate-400">
                Last traffic seen {new Date(data.lastSeen).toLocaleString()}
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
