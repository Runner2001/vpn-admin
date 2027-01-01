import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, CreditCard, TrendingUp, Users } from "lucide-react";
import type { StaffSession } from "../domain/staff/entities";
import { getStaffView, staffDashboard } from "../infrastructure/http/staffDashboardClient";
import { staffCanVisit } from "../utils/navigation";
import { api, type AuthUser } from "../services/api";
import type { DashboardDateRange, DashboardResponse, ServerMonitoringData } from "../types";
import { StatCard } from "../components/ui/StatCard";
import { StatusBadge } from "../components/ui/StatusBadge";
import { LoadingCard } from "../components/ui/LoadingCard";
import { ServerConnectionAlert } from "../components/ui/ServerConnectionAlert";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { useTranslation } from "../i18n/useTranslation";
import { translateError } from "../i18n/errorMessages";
import { translatePaymentMethod, translateVpnServiceState } from "../i18n/labels";

interface DashboardPageProps {
  staff?: StaffSession;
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
export default function DashboardPage({ user, onError, onAuthError, staff }: DashboardPageProps) {
  const { t, tPlural, formatDate } = useTranslation();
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
          staff ? getStaffView().then(view => staffDashboard(view, activeRange)) : api.getDashboard(activeRange),
          staff ? Promise.resolve(null) : api.getServerMonitoring(),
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
        else onError(translateError(err, "dashboard.loadFailed", t));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeRange, onAuthError, onError, refreshKey, t, staff]);

  if (loading) return <LoadingCard label={t("nav.dashboard")} />;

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
      ? t("dashboard.preset.all")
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
      {!staff && <ServerConnectionAlert
        servers={monitoring?.unreachableServers ?? []}
        onRetry={() => setRefreshKey((k) => k + 1)}
      />}

      {/* Top greeting + Date Filter bar */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">
              {t("dashboard.welcomeBack", { name: user.name })}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1.5">
              <Calendar size={13} />
              <span>
                {t("dashboard.showingMetrics", { range: rangeLabel })}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              aria-label={t("dashboard.preset.label")}
              value={preset}
              onChange={(e) => setPreset(e.target.value as DatePreset)}
              className="w-auto"
              containerClassName="w-fit"
            >
              <option value="all">{t("dashboard.preset.all")}</option>
              <option value="date">{t("dashboard.preset.date")}</option>
              <option value="range">{t("dashboard.preset.range")}</option>
              <option value="this_month">{t("dashboard.preset.thisMonth")}</option>
              <option value="last_month">{t("dashboard.preset.lastMonth")}</option>
              <option value="q1">{t("dashboard.preset.q1")}</option>
              <option value="q2">{t("dashboard.preset.q2")}</option>
              <option value="q3">{t("dashboard.preset.q3")}</option>
              <option value="q4">{t("dashboard.preset.q4")}</option>
              <option value="this_year">{t("dashboard.preset.thisYear")}</option>
              <option value="last_year">{t("dashboard.preset.lastYear")}</option>
            </Select>

            {isQuarter && (
              <Select
                aria-label={t("dashboard.quarterYear")}
                value={quarterYear}
                onChange={(e) => setQuarterYear(Number(e.target.value))}
                className="w-auto"
                containerClassName="w-fit"
              >
                {[currentYear - 2, currentYear - 1, currentYear, currentYear + 1].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </Select>
            )}

            {preset === "date" && (
              <Input
                type="date"
                aria-label={t("dashboard.selectDate")}
                value={singleDate}
                onChange={(e) => setSingleDate(e.target.value)}
                className="w-auto"
                containerClassName="w-fit"
              />
            )}

            {preset === "range" && (
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  type="date"
                  aria-label={t("dashboard.startDate")}
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="w-auto"
                  containerClassName="w-fit"
                />
                <span className="text-xs text-gray-400">{t("dashboard.rangeTo")}</span>
                <Input
                  type="date"
                  aria-label={t("dashboard.endDate")}
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="w-auto"
                  containerClassName="w-fit"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title={t("dashboard.confirmedRevenue")}
          value={`${Number(stats.totalRevenue || 0).toLocaleString()} MMK`}
          icon={TrendingUp}
          color="bg-purple-100 text-purple-600"
          description={tPlural(
            "dashboard.confirmedPayments.one",
            "dashboard.confirmedPayments.other",
            stats.confirmedPaymentsCount,
            { count: stats.confirmedPaymentsCount }
          )}
        />
        <StatCard
          title={t("dashboard.pendingPayments")}
          value={`${Number(stats.pendingRevenue || 0).toLocaleString()} MMK`}
          icon={CreditCard}
          color="bg-amber-100 text-amber-600"
          description={t("dashboard.awaitingConfirmation", {
            count: stats.pendingPaymentsCount,
          })}
        />
        <StatCard
          title={t("dashboard.newCustomers")}
          value={stats.newCustomers}
          icon={Users}
          color="bg-[var(--color-action-primary-subtle)] text-[var(--color-text-link)]"
          description={t("dashboard.totalActiveCustomers", {
            count: stats.totalCustomers,
          })}
        />
        <StatCard
          title={t("dashboard.activeSubscriptions")}
          value={stats.activeSubscriptions}
          icon={Clock}
          color="bg-green-100 text-green-600"
          description={t("dashboard.expiringAndExpired", {
            expiring: stats.expiringSoon,
            expired: stats.expiredSubscriptions,
          })}
        />
      </div>

      {/* Revenue Breakdown by Method & Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-slate-800">{t("dashboard.revenueByMethod")}</h3>
          {revenueByMethod.length === 0 ? (
            <p className="text-sm text-gray-400 mt-4">{t("dashboard.noConfirmedPayments")}</p>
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
                        {translatePaymentMethod(item.label, t)}{" "}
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
          <h3 className="font-semibold text-slate-800">{t("dashboard.revenueByPlan")}</h3>
          {revenueByPlan.length === 0 ? (
            <p className="text-sm text-gray-400 mt-4">{t("dashboard.noPlanSales")}</p>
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
                        <span className="text-xs text-gray-400">
                          {t("dashboard.soldCount", { count: item.count })}
                        </span>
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
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-slate-800">{t("dashboard.expiringSoon")}</h3>
            {(!staff || staffCanVisit("/customers", staff)) && <Link
              to="/customers"
              className="text-xs text-[var(--color-text-link)] hover:underline font-medium whitespace-nowrap"
            >
              {t("dashboard.manageCustomers")}
            </Link>}
          </div>
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b">
                <tr>
                  <th className="py-3">{t("dashboard.col.customer")}</th>
                  <th>{t("dashboard.col.plan")}</th>
                  <th>{t("dashboard.col.expiry")}</th>
                  <th>{t("dashboard.col.timeLeft")}</th>
                </tr>
              </thead>
              <tbody>
                {expiringSubscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-400">
                      {t("dashboard.noExpiring")}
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
                          status={
                            item.daysLeft === 0
                              ? "Expiring Soon"
                              : t("dashboard.daysLeft", { days: item.daysLeft })
                          }
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {!staff && <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-slate-800">{t("dashboard.serverStatus")}</h3>
          <div className="flex items-center gap-2 mt-5">
            <span className={`w-3 h-3 rounded-full ${serviceDot}`} />
            <span className={`text-sm font-medium ${serviceText}`}>
              {serviceState ? translateVpnServiceState(serviceState, t) : t("dashboard.checking")}
            </span>
          </div>

          <div className="mt-6 space-y-5 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">{t("dashboard.serversOnline")}</span>
              <span className="font-medium">{monitoring?.serversOnline || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">{t("dashboard.activeKeys")}</span>
              <span className="font-medium">{monitoring?.activeKeys || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">{t("dashboard.dataUsed")}</span>
              <span className="font-medium">{monitoring?.dataUsed || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">{t("dashboard.lastChecked")}</span>
              <span className="font-medium">{monitoring?.lastChecked || "—"}</span>
            </div>
          </div>
        </div>}
      </div>

      {/* Recent Payments & Subscriptions in Period */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-slate-800">{t("dashboard.recentPayments")}</h3>
            {(!staff || staffCanVisit("/payments", staff)) && <Link
              to="/payments"
              className="text-xs text-[var(--color-text-link)] hover:underline font-medium whitespace-nowrap"
            >
              {t("dashboard.viewAll")}
            </Link>}
          </div>
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b">
                <tr>
                  <th className="py-3">{t("dashboard.col.customer")}</th>
                  <th>{t("dashboard.col.method")}</th>
                  <th>{t("dashboard.col.amount")}</th>
                  <th>{t("dashboard.col.status")}</th>
                </tr>
              </thead>
              <tbody>
                {recentPayments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-400">
                      {t("dashboard.noPayments")}
                    </td>
                  </tr>
                ) : (
                  recentPayments.map((p) => (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="py-3.5 font-medium">{p.customer}</td>
                      <td>{translatePaymentMethod(p.method, t)}</td>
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
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-slate-800">{t("dashboard.recentSubscriptions")}</h3>
            {(!staff || staffCanVisit("/subscriptions", staff)) && <Link
              to="/subscriptions"
              className="text-xs text-[var(--color-text-link)] hover:underline font-medium whitespace-nowrap"
            >
              {t("dashboard.viewAll")}
            </Link>}
          </div>
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b">
                <tr>
                  <th className="py-3">{t("dashboard.col.customer")}</th>
                  <th>{t("dashboard.col.plan")}</th>
                  <th>{t("dashboard.col.expiry")}</th>
                  <th>{t("dashboard.col.status")}</th>
                </tr>
              </thead>
              <tbody>
                {recentSubscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-400">
                      {t("dashboard.noSubscriptions")}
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
