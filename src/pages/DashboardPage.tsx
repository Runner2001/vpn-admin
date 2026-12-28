import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, CreditCard, TrendingUp, Users } from "lucide-react";
import { api, type AuthUser } from "../services/api";
import type { DashboardDateRange, DashboardResponse, ServerMonitoringData } from "../types";
import { formatDate } from "../utils/format";
import { StatCard } from "../components/ui/StatCard";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { ServerConnectionAlert } from "../components/ui/ServerConnectionAlert";

interface DashboardPageProps {
  user: AuthUser;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

type DatePreset =
  | "all"
  | "date"
  | "range"
  | "this_month"
  | "last_month"
  | "this_year"
  | "last_year"
  | "q1"
  | "q2"
  | "q3"
  | "q4";

const pad = (n: number) => String(n).padStart(2, "0");
const toYmd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function computePresetRange(
  preset: DatePreset,
  quarterYear: number,
  singleDate: string,
  customStart: string,
  customEnd: string
): DashboardDateRange {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();

  switch (preset) {
    case "all":
      return {};
    case "date":
      return singleDate ? { startDate: singleDate, endDate: singleDate } : {};
    case "range":
      return {
        startDate: customStart || undefined,
        endDate: customEnd || undefined,
      };
    case "this_month":
      return {
        startDate: toYmd(new Date(y, m, 1)),
        endDate: toYmd(new Date(y, m + 1, 0)),
      };
    case "last_month":
      return {
        startDate: toYmd(new Date(y, m - 1, 1)),
        endDate: toYmd(new Date(y, m, 0)),
      };
    case "this_year":
      return { startDate: `${y}-01-01`, endDate: `${y}-12-31` };
    case "last_year":
      return { startDate: `${y - 1}-01-01`, endDate: `${y - 1}-12-31` };
    case "q1":
      return { startDate: `${quarterYear}-01-01`, endDate: `${quarterYear}-03-31` };
    case "q2":
      return { startDate: `${quarterYear}-04-01`, endDate: `${quarterYear}-06-30` };
    case "q3":
      return { startDate: `${quarterYear}-07-01`, endDate: `${quarterYear}-09-30` };
    case "q4":
      return { startDate: `${quarterYear}-10-01`, endDate: `${quarterYear}-12-31` };
  }
}

const INITIAL_DASHBOARD: DashboardResponse = {
  stats: {
    totalCustomers: 0,
    newCustomers: 0,
    activeSubscriptions: 0,
    expiredSubscriptions: 0,
    totalRevenue: 0,
    confirmedPaymentsCount: 0,
    pendingRevenue: 0,
    pendingPaymentsCount: 0,
    expiringSoon: 0,
  },
  recentSubscriptions: [],
  recentPayments: [],
  expiringSubscriptions: [],
  revenueByMethod: [],
  revenueByPlan: [],
};

function getDefaultDates() {
  const now = new Date();
  const year = now.getFullYear();
  return {
    todayStr: toYmd(now),
    currentYear: year,
    monthStartStr: toYmd(new Date(year, now.getMonth(), 1)),
  };
}

/**
 * Business overview dashboard with date/quarter/range filtering, revenue breakdowns,
 * expiring-soon alerts, recent activity, and live Outline server health.
 */
export default function DashboardPage({ user, onError, onAuthError }: DashboardPageProps) {
  const [{ todayStr, currentYear, monthStartStr }] = useState(getDefaultDates);

  const [preset, setPreset] = useState<DatePreset>("this_month");
  const [quarterYear, setQuarterYear] = useState<number>(currentYear);
  const [singleDate, setSingleDate] = useState<string>(todayStr);
  const [customStart, setCustomStart] = useState<string>(monthStartStr);
  const [customEnd, setCustomEnd] = useState<string>(todayStr);

  const [data, setData] = useState<DashboardResponse>(INITIAL_DASHBOARD);
  const [monitoring, setMonitoring] = useState<ServerMonitoringData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const activeRange = useMemo(
    () => computePresetRange(preset, quarterYear, singleDate, customStart, customEnd),
    [preset, quarterYear, singleDate, customStart, customEnd]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [dash, mon] = await Promise.all([
          api.getDashboard(activeRange),
          api.getServerMonitoring(),
        ]);
        if (cancelled) return;
        setData(dash);
        setMonitoring(mon);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(err instanceof Error ? err.message : "Failed to load dashboard");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeRange, onAuthError, onError, refreshKey]);

  if (loading) return <LoadingCard label="Dashboard" />;

  const {
    stats,
    recentSubscriptions,
    recentPayments,
    expiringSubscriptions,
    revenueByMethod,
    revenueByPlan,
  } = data;

  const isQuarter = preset === "q1" || preset === "q2" || preset === "q3" || preset === "q4";
  const rangeLabel =
    !activeRange.startDate && !activeRange.endDate
      ? "All Time"
      : activeRange.startDate === activeRange.endDate
      ? formatDate(activeRange.startDate)
      : `${formatDate(activeRange.startDate)} – ${formatDate(activeRange.endDate)}`;

  const serviceState = monitoring?.vpnService;
  const serviceDot =
    !serviceState || serviceState === "No server added"
      ? "bg-gray-400"
      : serviceState === "All servers online"
      ? "bg-green-500"
      : serviceState === "Partly online"
      ? "bg-amber-500"
      : "bg-red-500";
  const serviceText =
    !serviceState || serviceState === "No server added"
      ? "text-gray-500"
      : serviceState === "All servers online"
      ? "text-green-600"
      : serviceState === "Partly online"
      ? "text-amber-600"
      : "text-red-600";

  return (
    <div className="space-y-6">
      <ServerConnectionAlert
        servers={monitoring?.unreachableServers ?? []}
        onRetry={() => setRefreshKey((k) => k + 1)}
      />

      {/* Top greeting + Date Filter bar */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">Welcome back, {user.name}</h3>
            <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1.5">
              <Calendar size={13} />
              Showing business metrics for <span className="font-medium text-slate-700">{rangeLabel}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Date filter preset"
              value={preset}
              onChange={(e) => setPreset(e.target.value as DatePreset)}
              className="border rounded-lg px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
            >
              <option value="all">All Time</option>
              <option value="date">By Date</option>
              <option value="range">By Date Range</option>
              <option value="this_month">This Month</option>
              <option value="last_month">Last Month</option>
              <option value="q1">First Quarter (Q1)</option>
              <option value="q2">Second Quarter (Q2)</option>
              <option value="q3">Third Quarter (Q3)</option>
              <option value="q4">Fourth Quarter (Q4)</option>
              <option value="this_year">This Year</option>
              <option value="last_year">Last Year</option>
            </select>

            {isQuarter && (
              <select
                aria-label="Quarter year"
                value={quarterYear}
                onChange={(e) => setQuarterYear(Number(e.target.value))}
                className="border rounded-lg px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
              >
                {[currentYear - 2, currentYear - 1, currentYear, currentYear + 1].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            )}

            {preset === "date" && (
              <input
                type="date"
                aria-label="Select date"
                value={singleDate}
                onChange={(e) => setSingleDate(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
              />
            )}

            {preset === "range" && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  aria-label="Start date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
                />
                <span className="text-xs text-gray-400">to</span>
                <input
                  type="date"
                  aria-label="End date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Confirmed Revenue"
          value={`${Number(stats.totalRevenue || 0).toLocaleString()} MMK`}
          icon={TrendingUp}
          color="bg-purple-100 text-purple-600"
          description={`${stats.confirmedPaymentsCount} confirmed payment${
            stats.confirmedPaymentsCount === 1 ? "" : "s"
          } in period`}
        />
        <StatCard
          title="Pending Payments"
          value={`${Number(stats.pendingRevenue || 0).toLocaleString()} MMK`}
          icon={CreditCard}
          color="bg-amber-100 text-amber-600"
          description={`${stats.pendingPaymentsCount} awaiting confirmation`}
        />
        <StatCard
          title="New Customers"
          value={stats.newCustomers}
          icon={Users}
          color="bg-[var(--color-action-primary-subtle)] text-[var(--color-text-link)]"
          description={`${stats.totalCustomers} total active customers`}
        />
        <StatCard
          title="Active Subscriptions"
          value={stats.activeSubscriptions}
          icon={Clock}
          color="bg-green-100 text-green-600"
          description={`${stats.expiringSoon} expiring in 7d · ${stats.expiredSubscriptions} expired`}
        />
      </div>

      {/* Revenue Breakdown by Method & Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-slate-800">Revenue by Payment Method</h3>
          {revenueByMethod.length === 0 ? (
            <p className="text-sm text-gray-400 mt-4">No confirmed payments in this period.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {revenueByMethod.map((item) => {
                const pct =
                  stats.totalRevenue > 0
                    ? Math.round((item.amount / stats.totalRevenue) * 100)
                    : 0;
                return (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700">
                        {item.label}{" "}
                        <span className="text-xs text-gray-400">({item.count})</span>
                      </span>
                      <span className="font-semibold text-slate-800">
                        {item.amount.toLocaleString()} MMK ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full">
                      <div
                        className="h-2 bg-[var(--color-action-primary-default)] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-slate-800">Revenue by Plan</h3>
          {revenueByPlan.length === 0 ? (
            <p className="text-sm text-gray-400 mt-4">No plan sales in this period.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {revenueByPlan.map((item) => {
                const pct =
                  stats.totalRevenue > 0
                    ? Math.round((item.amount / stats.totalRevenue) * 100)
                    : 0;
                return (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700">
                        {item.label}{" "}
                        <span className="text-xs text-gray-400">({item.count} sold)</span>
                      </span>
                      <span className="font-semibold text-slate-800">
                        {item.amount.toLocaleString()} MMK ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full">
                      <div
                        className="h-2 bg-purple-600 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Expiring Soon + Server Status */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Expiring Soon (Next 7 Days)</h3>
            <Link to="/customers" className="text-xs text-[var(--color-text-link)] hover:underline font-medium">
              Manage Customers
            </Link>
          </div>
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b">
                <tr>
                  <th className="py-3">Customer</th>
                  <th>Plan</th>
                  <th>Expiry</th>
                  <th>Time Left</th>
                </tr>
              </thead>
              <tbody>
                {expiringSubscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-400">
                      No subscriptions expiring in the next 7 days
                    </td>
                  </tr>
                ) : (
                  expiringSubscriptions.map((item) => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="py-3.5 font-medium">{item.customer}</td>
                      <td>{item.plan}</td>
                      <td>{formatDate(item.expiryDate)}</td>
                      <td>
                        <StatusBadge
                          status={item.daysLeft === 0 ? "Expiring Soon" : `${item.daysLeft}d left`}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-slate-800">Server Status</h3>
          <div className="flex items-center gap-2 mt-5">
            <span className={`w-3 h-3 rounded-full ${serviceDot}`} />
            <span className={`text-sm font-medium ${serviceText}`}>
              {serviceState || "Checking..."}
            </span>
          </div>

          <div className="mt-6 space-y-5 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Servers online</span>
              <span className="font-medium">{monitoring?.serversOnline || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Active keys</span>
              <span className="font-medium">{monitoring?.activeKeys || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Data used</span>
              <span className="font-medium">{monitoring?.dataUsed || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Last checked</span>
              <span className="font-medium">{monitoring?.lastChecked || "—"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Payments & Subscriptions in Period */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Recent Payments in Period</h3>
            <Link to="/payments" className="text-xs text-[var(--color-text-link)] hover:underline font-medium">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b">
                <tr>
                  <th className="py-3">Customer</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentPayments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-400">
                      No payments in this period
                    </td>
                  </tr>
                ) : (
                  recentPayments.map((p) => (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="py-3.5 font-medium">{p.customer}</td>
                      <td>{p.method}</td>
                      <td>{p.amount.toLocaleString()} MMK</td>
                      <td>
                        <StatusBadge status={p.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Recent Subscriptions in Period</h3>
            <Link to="/subscriptions" className="text-xs text-[var(--color-text-link)] hover:underline font-medium">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b">
                <tr>
                  <th className="py-3">Customer</th>
                  <th>Plan</th>
                  <th>Expiry</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentSubscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-400">
                      No subscriptions in this period
                    </td>
                  </tr>
                ) : (
                  recentSubscriptions.map((item) => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="py-3.5 font-medium">{item.customer}</td>
                      <td>{item.plan}</td>
                      <td>{formatDate(item.expiryDate)}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
