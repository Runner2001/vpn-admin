import { useEffect, useState } from "react";
import { Activity, CheckCircle, Clock, KeyRound, Server, Wifi } from "lucide-react";
import { api } from "../services/api";
import type { OutlineKeyItem, ServerItem, ServerMonitoringData } from "../types";
import { filterBySearch, formatDate, timeAgo } from "../utils/format";
import { Stat } from "../components/ui/Stat";
import { StatusBadge } from "../components/ui/StatusBadge";
import { Table } from "../components/ui/Table";
import { UsageCell } from "../components/ui/UsageCell";
import { LoadingCard } from "../components/ui/LoadingCard";
import { ServerConnectionAlert } from "../components/ui/ServerConnectionAlert";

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
          api.getServerMonitoring(),
          api.getServers(),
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
        else onError(err instanceof Error ? err.message : "Failed to load monitoring data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [onAuthError, onError, refreshKey]);

  if (loading) return <LoadingCard label="Server Monitoring" />;

  return (
    <div className="space-y-8">
      <ServerConnectionAlert servers={servers} onRetry={() => setRefreshKey((k) => k + 1)} />

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {(
          [
            ["Servers Online", monitoring?.serversOnline || "—", Server],
            ["Active Keys", monitoring?.activeKeys || "—", KeyRound],
            ["Data Used", monitoring?.dataUsed || "—", Activity],
            ["Data Remaining", monitoring?.dataRemaining || "—", Wifi],
            ["VPN Service", monitoring?.vpnService || "—", CheckCircle],
            ["Last Checked", monitoring?.lastChecked || "—", Clock],
          ] as const
        ).map(([title, value, Icon]) => (
          <div key={title} className="bg-white p-6 rounded-xl border">
            <Icon className="text-[var(--color-text-link)]" size={25} />
            <p className="text-gray-500 mt-4 text-sm">{title}</p>
            <h3 className="text-2xl font-bold mt-2">{value}</h3>
          </div>
        ))}
      </div>

      <section className="space-y-4">
        <h3 className="font-semibold text-slate-800">Outline Server Data</h3>
        {servers.length === 0 && (
          <div className="bg-white rounded-xl border p-6 text-sm text-gray-500">No servers yet.</div>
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
                    {sv.simulated ? "Demo server (simulated keys)" : sv.host}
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
                      title="Open the server once in this browser and accept its self-signed certificate"
                    >
                      Trust certificate
                    </button>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <Stat
                  label="Total data (purchased)"
                  value={sv.purchasedGB != null ? `${sv.purchasedGB} GB` : "Not set"}
                />
                <Stat label="Used" value={sv.usedGB != null ? `${sv.usedGB} GB` : "—"} />
                <Stat
                  label="Remaining"
                  value={sv.remainingGB != null ? `${sv.remainingGB} GB` : "—"}
                />
              </div>

              {pct != null && (
                <div>
                  <div className="h-2 bg-gray-100 rounded-full">
                    <div className={`h-2 rounded-full ${bar}`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{pct}% of purchased data used</p>
                </div>
              )}

              <div className="grid sm:grid-cols-4 gap-4 border-t pt-4">
                <Stat label="Server started" value={formatDate(sv.createdAt)} />
                <Stat label="Current cycle started" value={formatDate(sv.cycleStart)} />
                <Stat
                  label="Data resets on"
                  value={sv.resetDay != null ? `Day ${sv.resetDay}` : "Not set"}
                  sub={
                    sv.nextReset
                      ? `Next: ${formatDate(sv.nextReset)} (in ${sv.daysToReset} day${
                          sv.daysToReset === 1 ? "" : "s"
                        })`
                      : undefined
                  }
                />
                <Stat label="Active keys" value={sv.activeKeys} />
              </div>

              {(sv.purchasedGB == null || sv.resetDay == null) && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  Purchased data and reset day are not set. Add them in Settings, Edit, because
                  Outline does not know what your hosting plan includes.
                </p>
              )}
            </div>
          );
        })}
        <p className="text-xs text-gray-500">
          &quot;Used&quot; is the traffic Outline reports for all keys on the server. Outline
          reports it over a rolling window (about the last 30 days), so it can differ from your
          host&apos;s billing cycle.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold text-slate-800">Keys on the Outline servers</h3>
          <p className="text-xs text-gray-500">
            {outlineKeys.length} key{outlineKeys.length === 1 ? "" : "s"} ·{" "}
            {outlineKeys.filter((k) => !k.linked).length} not linked to a customer
          </p>
        </div>
        <Table
          columns={[
            "User",
            "Server",
            "Key ID",
            "Devices",
            "Data (used / limit)",
            "Last seen",
            "Start date",
            "Expiry date",
            "Status",
          ]}
          emptyText="No keys found on the Outline servers"
          rows={filterBySearch(outlineKeys, search).map((k) => {
            const id = `${k.serverId}-${k.outlineKeyId}`;
            return [
              <div key={`mon-user-${id}`}>
                <p className="font-medium">{k.customer || k.name || "(no name)"}</p>
                {!k.linked && k.name && (
                  <p className="text-xs text-gray-500">Created in Outline Manager</p>
                )}
              </div>,
              k.server,
              k.outlineKeyId,
              k.devices == null ? (
                <span
                  key={`mon-dev-${id}`}
                  className="text-gray-400"
                  title="Outline did not report device info"
                >
                  —
                </span>
              ) : (
                <span
                  key={`mon-dev-${id}`}
                  className="font-semibold"
                  title={`Estimated most devices connected at once in the last 30 days${
                    k.devicesAt ? ` (peak on ${formatDate(k.devicesAt)})` : ""
                  }`}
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
              k.devices == null ? "—" : k.lastSeen ? timeAgo(k.lastSeen) : "No traffic in 30 days",
              formatDate(k.startDate),
              formatDate(k.expiryDate),
              <StatusBadge key={`mon-status-${id}`} status={k.status} />,
            ];
          })}
        />
        <p className="text-xs text-gray-500">
          &quot;Devices&quot; is Outline&apos;s estimate of the most devices connected to the key at
          the same time in the last 30 days. It counts devices but cannot say which devices they
          are, and it comes from an experimental Outline feature that needs a recent server
          version. Start and expiry dates are only known for keys the dashboard created.
        </p>
      </section>
    </div>
  );
}
