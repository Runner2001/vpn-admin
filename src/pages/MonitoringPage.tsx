import { useEffect, useState } from "react";
import { Activity, CheckCircle, Clock, KeyRound, Server, Wifi } from "lucide-react";
import { api, getServerMonitoring, listServers } from "../services/api";
import type { OutlineKeyItem, ServerItem, ServerMonitoringData } from "../types";
import { filterBySearch } from "../utils/format";
import { Stat } from "../components/ui/Stat";
import { StatusBadge } from "../components/ui/StatusBadge";
import { Table } from "../components/ui/Table";
import { UsageCell } from "../components/ui/UsageCell";
import { LoadingCard } from "../components/ui/LoadingCard";
import { ServerConnectionAlert } from "../components/ui/ServerConnectionAlert";
import { useTranslation } from "../i18n/useTranslation";
import { translateError } from "../i18n/errorMessages";
import { translateVpnServiceState } from "../i18n/labels";

interface MonitoringPageProps {
  search: string;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

/**
 * Live Outline server monitoring: aggregate KPIs, per-server data/reset-cycle cards,
 * and a table of every key on the Outline servers (including unlinked keys and device peaks).
 */
export default function MonitoringPage({ search, onError, onAuthError }: MonitoringPageProps) {
  const { t, tPlural, formatDate, timeAgo } = useTranslation();
  const [monitoring, setMonitoring] = useState<ServerMonitoringData | null>(null);
  const [servers, setServers] = useState<ServerItem[]>([]);
  const [outlineKeys, setOutlineKeys] = useState<OutlineKeyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const [mon, serverList, keyList] = await Promise.all([
          getServerMonitoring(),
          listServers(),
          api.getOutlineKeys(),
        ]);
        if (cancelled) return;
        setMonitoring(mon);
        setServers(serverList);
        setOutlineKeys(keyList);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(translateError(err, "monitoring.loadFailed", t));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [onAuthError, onError, refreshKey, t]);

  if (loading) return <LoadingCard label={t("nav.monitoring")} />;

  return (
    <div className="space-y-8">
      <ServerConnectionAlert servers={servers} onRetry={() => setRefreshKey((k) => k + 1)} />

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {(
          [
            ["monitoring.serversOnline", monitoring?.serversOnline || "—", Server],
            ["monitoring.activeKeys", monitoring?.activeKeys || "—", KeyRound],
            ["monitoring.dataUsed", monitoring?.dataUsed || "—", Activity],
            ["monitoring.dataRemaining", monitoring?.dataRemaining || "—", Wifi],
            ["monitoring.vpnService", monitoring?.vpnService || "—", CheckCircle],
            ["monitoring.lastChecked", monitoring?.lastChecked || "—", Clock],
          ] as const
        ).map(([titleKey, value, Icon]) => (
          <div key={titleKey} className="bg-white p-6 rounded-xl border">
            <Icon className="text-[var(--color-text-link)]" size={25} />
            <p className="text-gray-500 mt-4 text-sm">{t(titleKey)}</p>
            <h3 className="text-2xl font-bold mt-2">
              {titleKey === "monitoring.vpnService"
                ? translateVpnServiceState(value, t)
                : value}
            </h3>
          </div>
        ))}
      </div>

      <section className="space-y-4">
        <h3 className="font-semibold text-slate-800">{t("monitoring.outlineServerData")}</h3>
        {servers.length === 0 && (
          <div className="bg-white rounded-xl border p-6 text-sm text-gray-500">
            {t("monitoring.noServers")}
          </div>
        )}
        {servers.map((sv) => {
          const pct =
            sv.purchasedGB && sv.usedGB != null
              ? Math.min(100, Math.round((sv.usedGB / sv.purchasedGB) * 100))
              : null;
          const bar =
            pct == null ? "" : pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-500" : "bg-blue-500";
          return (
            <div key={sv.id} className="bg-white rounded-xl border p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-lg">{sv.name}</h4>
                  <p className="text-xs text-gray-500">
                    {sv.simulated ? t("monitoring.demoServer") : sv.host}
                    {sv.version ? ` · Outline ${sv.version}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={!sv.active ? "Disabled" : sv.status || "Active"} />
                  {sv.status === "Unreachable" && sv.trustUrl && (
                    <button
                      type="button"
                      onClick={() => window.open(sv.trustUrl!, "_blank", "noopener,noreferrer")}
                      className="text-xs font-medium text-amber-700 underline hover:text-amber-900"
                      title={t("monitoring.trustTitle")}
                    >
                      {t("monitoring.trustCertificate")}
                    </button>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <Stat
                  label={t("monitoring.totalData")}
                  value={
                    sv.purchasedGB != null
                      ? t("common.gb", { value: sv.purchasedGB })
                      : t("monitoring.notSet")
                  }
                />
                <Stat
                  label={t("monitoring.used")}
                  value={sv.usedGB != null ? t("common.gb", { value: sv.usedGB }) : "—"}
                />
                <Stat
                  label={t("monitoring.remaining")}
                  value={sv.remainingGB != null ? t("common.gb", { value: sv.remainingGB }) : "—"}
                />
              </div>

              {pct != null && (
                <div>
                  <div className="h-2 bg-gray-100 rounded-full">
                    <div className={`h-2 rounded-full ${bar}`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {t("monitoring.dataUsedPercent", { pct })}
                  </p>
                </div>
              )}

              <div className="grid sm:grid-cols-4 gap-4 border-t pt-4">
                <Stat label={t("monitoring.serverStarted")} value={formatDate(sv.createdAt)} />
                <Stat label={t("monitoring.currentCycleStarted")} value={formatDate(sv.cycleStart)} />
                <Stat
                  label={t("monitoring.dataResetsOn")}
                  value={
                    sv.resetDay != null
                      ? t("monitoring.dayN", { day: sv.resetDay })
                      : t("monitoring.notSet")
                  }
                  sub={
                    sv.nextReset
                      ? tPlural("monitoring.nextReset.one", "monitoring.nextReset.other", sv.daysToReset ?? 0, {
                          date: formatDate(sv.nextReset),
                          days: sv.daysToReset ?? 0,
                        })
                      : undefined
                  }
                />
                <Stat label={t("monitoring.activeKeysStat")} value={sv.activeKeys} />
              </div>

              {(sv.purchasedGB == null || sv.resetDay == null) && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  {t("monitoring.missingConfigNote")}
                </p>
              )}
            </div>
          );
        })}
        <p className="text-xs text-gray-500">{t("monitoring.usageNote")}</p>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold text-slate-800">{t("monitoring.keysOnServers")}</h3>
          <p className="text-xs text-gray-500">
            {tPlural("monitoring.keysSummary.one", "monitoring.keysSummary.other", outlineKeys.length, {
              keys: outlineKeys.length,
              unlinked: outlineKeys.filter((k) => !k.linked).length,
            })}
          </p>
        </div>
        <Table
          columns={[
            t("monitoring.col.user"),
            t("monitoring.col.server"),
            t("monitoring.col.keyId"),
            t("monitoring.col.devices"),
            t("monitoring.col.data"),
            t("monitoring.col.lastSeen"),
            t("monitoring.col.startDate"),
            t("monitoring.col.expiryDate"),
            t("monitoring.col.status"),
          ]}
          emptyText={t("monitoring.emptyKeys")}
          rows={filterBySearch(outlineKeys, search).map((k) => {
            const id = `${k.serverId}-${k.outlineKeyId}`;
            return [
              <div key={`mon-user-${id}`}>
                <p className="font-medium">{k.customer || k.name || t("monitoring.noName")}</p>
                {!k.linked && k.name && (
                  <p className="text-xs text-gray-500">{t("monitoring.createdInOutline")}</p>
                )}
              </div>,
              k.server,
              k.outlineKeyId,
              k.devices == null ? (
                <span
                  key={`mon-dev-${id}`}
                  className="text-gray-400"
                  title={t("monitoring.noDeviceInfo")}
                >
                  —
                </span>
              ) : (
                <span
                  key={`mon-dev-${id}`}
                  className="font-semibold"
                  title={
                    k.devicesAt
                      ? t("monitoring.devicesTitlePeak", { date: formatDate(k.devicesAt) })
                      : t("monitoring.devicesTitle")
                  }
                >
                  {k.devices}
                </span>
              ),
              <UsageCell
                key={`mon-usage-${id}`}
                used={k.used_gb}
                limit={k.limit_gb}
                remaining={k.remaining_gb}
              />,
              k.devices == null
                ? "—"
                : k.lastSeen
                  ? timeAgo(k.lastSeen)
                  : t("monitoring.noTraffic"),
              formatDate(k.startDate),
              formatDate(k.expiryDate),
              <StatusBadge key={`mon-status-${id}`} status={k.status} />,
            ];
          })}
        />
        <p className="text-xs text-gray-500">{t("monitoring.devicesNote")}</p>
      </section>
    </div>
  );
}
