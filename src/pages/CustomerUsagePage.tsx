import { useEffect, useState } from "react";
import { Wifi } from "lucide-react";
import type { PublicUsageResponse } from "../types";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher";
import { useTranslation } from "../i18n/useTranslation";
import { translateStatus } from "../i18n/labels";
import { translateErrorMessage } from "../i18n/errorMessages";

type UsageError =
  | { kind: "notConfigured" }
  | { kind: "invalidLink" }
  | { kind: "loadFailed" }
  | { kind: "external"; message: string };

export default function CustomerUsagePage({ token }: { token: string }) {
  const workerUrl = String(import.meta.env.VITE_USAGE_WORKER_URL || "").replace(/\/+$/, "");
  const [data, setData] = useState<PublicUsageResponse | null>(null);
  const [error, setError] = useState<UsageError | null>(
    workerUrl ? null : { kind: "notConfigured" },
  );
  const [loading, setLoading] = useState(Boolean(workerUrl));
  const { t, language, formatDate } = useTranslation();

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
          if (typeof body?.error === "string" && body.error.trim()) {
            setError({ kind: "external", message: body.error });
          } else {
            setError({ kind: "invalidLink" });
          }
          return;
        }
        setData(body as PublicUsageResponse);
      } catch (err: unknown) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          setError({ kind: "loadFailed" });
        }
      } finally {
        setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [token, workerUrl]);

  const errorMessage = (value: UsageError): string => {
    if (value.kind === "notConfigured") return t("usage.notConfigured");
    if (value.kind === "invalidLink") return t("usage.invalidLink");
    if (value.kind === "loadFailed") return t("usage.loadFailed");
    return translateErrorMessage(value.message, t);
  };

  const formatGB = (value: number | null) =>
    value == null ? t("common.unknown") : `${value.toFixed(2).replace(/\.?0+$/, "")} GB`;

  const dateLocale = language === "my" ? "my-MM" : "en-GB";

  return (
    <main className="min-h-screen bg-slate-950 text-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="rounded-xl bg-[var(--color-action-primary-default)] p-2.5 text-white">
              <Wifi size={24} />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold">{t("usage.title")}</h1>
              <p className="text-sm text-slate-500">{t("usage.subtitle")}</p>
            </div>
          </div>
          <LanguageSwitcher />
        </div>

        {loading && (
          <div className="rounded-2xl bg-slate-50 p-8 text-center text-sm text-slate-500">
            {t("usage.loading")}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
            <p className="font-semibold">{t("usage.unavailable")}</p>
            <p className="mt-1 text-sm">{errorMessage(error)}</p>
          </div>
        )}

        {!loading && !error && data && (
          <div className="space-y-4">
            <div
              className={`rounded-2xl p-4 ${
                data.status === "Active" ? "bg-emerald-50" : "bg-amber-50"
              }`}
            >
              <p className="text-sm text-slate-500">{t("usage.subscriptionStatus")}</p>
              <p
                className={`mt-1 text-lg font-bold ${
                  data.status === "Active" ? "text-emerald-700" : "text-amber-700"
                }`}
              >
                {translateStatus(data.status, t)}
              </p>
              {data.expiryDate && (
                <p className="mt-1 text-sm text-slate-600">
                  {t("usage.endsOn", { date: formatDate(data.expiryDate) })}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-sm text-slate-500">{t("usage.used")}</p>
                <p className="mt-1 text-2xl font-bold">{formatGB(data.usedGB)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-sm text-slate-500">{t("usage.remaining")}</p>
                <p className="mt-1 text-2xl font-bold">{formatGB(data.remainingGB)}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-sm text-slate-500">{t("usage.dataLimit")}</p>
                <p className="mt-1 text-lg font-bold">{formatGB(data.limitGB)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-sm text-slate-500">{t("usage.peakDevices")}</p>
                <p className="mt-1 text-lg font-bold">
                  {data.peakDevices ?? t("common.unknown")}
                </p>
              </div>
            </div>

            {data.lastSeen && (
              <p className="text-center text-xs text-slate-400">
                {t("usage.lastTrafficSeen", {
                  date: new Date(data.lastSeen).toLocaleString(dateLocale),
                })}
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
