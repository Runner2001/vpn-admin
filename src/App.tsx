import React, { useEffect, useState, useCallback } from "react";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Package,
  KeyRound,
  Server,
  Settings,
  Search,
  Bell,
  Plus,
  Menu,
  X,
  CheckCircle,
  Copy,
  Clock,
  Activity,
  Wifi,
  LogOut,
  TrendingUp,
  ShieldAlert,
} from "lucide-react";
import { api, subscribeAuth, type AuthUser } from "./services/api";
import { isFirebaseConfigured } from "./lib/firebase";

interface NavItem {
  name: string;
  icon: React.ComponentType<{ size?: number }>;
}

const navigation: NavItem[] = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Customers", icon: Users },
  { name: "Subscriptions", icon: CreditCard },
  { name: "Plans", icon: Package },
  { name: "Payments", icon: CreditCard },
  { name: "Access Keys", icon: KeyRound },
  { name: "Server Monitoring", icon: Server },
  { name: "Settings", icon: Settings },
];

interface DashboardStats {
  totalCustomers: number;
  activeSubscriptions: number;
  totalRevenue: number;
  expiringSoon: number;
}

interface RecentSubscription {
  id: string | number;
  customer: string;
  plan: string;
  expiryDate: string;
  status: string;
}

interface DashboardResponse {
  stats: DashboardStats;
  recentSubscriptions: RecentSubscription[];
}

interface CustomerItem {
  customer_id: string | number;
  full_name: string;
  phone_number: string;
  status: string;
  plan_name?: string | null;
  expires_at?: string | null;
  used_gb?: number | null;
  limit_gb?: number | null;
  remaining_gb?: number | null;
  server_name?: string | null;
}

interface SubscriptionItem {
  id: string | number;
  customer: string;
  plan: string;
  startDate: string;
  expiryDate: string;
  status: string;
}

interface PlanItem {
  id: string | number;
  name: string;
  price: number;
  duration: number;
  dataLimit: number;
}

interface PaymentItem {
  id: string | number;
  customer: string;
  plan?: string;
  type?: string;
  amount: number;
  method: string;
  date: string;
  status: string;
}

interface AccessKeyItem {
  id: string | number;
  customer: string;
  outlineKeyId: string;
  accessUrl?: string | null;
  dataLimitGB?: number;
  usedGB?: number | null;
  remainingGB?: number | null;
  server?: string | null;
  startDate?: string | null;
  expiryDate?: string | null;
  status: string;
}

interface OutlineKeyItem {
  serverId: number;
  server: string;
  outlineKeyId: string;
  name: string | null;
  customer: string | null;
  linked: boolean;
  plan: string | null;
  startDate: string | null;
  expiryDate: string | null;
  status: string;
  used_gb: number | null;
  limit_gb: number | null;
  remaining_gb: number | null;
  devices: number | null;
  devicesAt: string | null;
  lastSeen: string | null;
}

interface ServerItem {
  id: number;
  name: string;
  host: string;
  simulated: boolean;
  active: boolean;
  purchasedGB: number | null;
  resetDay: number | null;
  activeKeys: number;
  status: string | null;
  usedGB: number | null;
  remainingGB: number | null;
  createdAt?: string | null;
  version?: string | null;
  cycleStart?: string | null;
  nextReset?: string | null;
  daysToReset?: number | null;
}

interface KeyDelivery {
  server?: string;
  customer?: string;
  type?: string;
  accessUrl: string | null;
  expiresAt?: string;
  simulated?: boolean;
}

interface ServerMonitoringData {
  serversOnline?: string;
  activeKeys?: string;
  dataUsed?: string;
  dataRemaining?: string;
  vpnService?: string;
  lastChecked?: string;
}

interface SettingsData {
  outlineServer?: {
    configured?: boolean;
    apiUrl?: string;
  };
  adminAccount?: {
    email?: string;
  };
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Active: "bg-green-100 text-green-700",
    Confirmed: "bg-green-100 text-green-700",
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

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

function LoginScreen({
  onLoginSuccess,
}: {
  onLoginSuccess: (user: AuthUser) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await api.login(email, password);
      onLoginSuccess(data.user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-7 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-blue-600 text-white p-2.5 rounded-xl">
            <Wifi size={22} />
          </div>
          <div>
            <h1 className="font-bold text-xl text-slate-800">VPN Admin Login</h1>
            <p className="text-xs text-gray-500">
              Sign in to manage subscriptions & keys
            </p>
          </div>
        </div>

        {!isFirebaseConfigured && (
          <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
            Firebase is not configured yet. Paste your web-app config into{" "}
            <code className="font-mono">src/firebaseConfig.ts</code> (see the README).
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-2.5 rounded-lg transition"
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Sidebar({
  page,
  setPage,
  open,
  setOpen,
  user,
  onLogout,
}: {
  page: string;
  setPage: (page: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  user: AuthUser;
  onLogout: () => void;
}) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64
        bg-slate-950 text-white flex flex-col
        transform transition-transform duration-300
        ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="h-20 px-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Wifi size={22} />
            </div>
            <div>
              <h1 className="font-bold text-lg">VPN Admin</h1>
              <p className="text-xs text-slate-400">Management System</p>
            </div>
          </div>

          <button onClick={() => setOpen(false)} className="lg:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <p className="text-xs text-slate-500 uppercase px-3 mb-3">Main Menu</p>

          {navigation.map((item) => {
            const Icon = item.icon;
            const active = page === item.name;

            return (
              <button
                key={item.name}
                onClick={() => {
                  setPage(item.name);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-3
                rounded-lg text-sm transition ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="font-bold">{(user?.name || "A")[0]}</span>
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user?.name || "Administrator"}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {user?.role || "Super Admin"}
              </p>
            </div>

            <button
              onClick={onLogout}
              title="Log out"
              className="text-slate-400 hover:text-white"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function Header({
  page,
  search,
  setSearch,
  setOpen,
}: {
  page: string;
  search: string;
  setSearch: (value: string) => void;
  setOpen: (open: boolean) => void;
}) {
  return (
    <header className="bg-white border-b border-gray-200 h-20 px-5 lg:px-8 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button className="lg:hidden" onClick={() => setOpen(true)}>
          <Menu size={23} />
        </button>

        <div>
          <h2 className="font-bold text-xl text-slate-800">{page}</h2>
          <p className="text-xs text-gray-500">VPN Admin / {page}</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center bg-gray-100 px-3 py-2 rounded-lg">
          <Search size={17} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none ml-2 text-sm w-44"
          />
        </div>

        <button className="relative text-gray-500">
          <Bell size={21} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>
      </div>
    </header>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  description,
}: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ size?: number }>;
  color: string;
  description: string;
}) {
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-2">{value}</h3>
        </div>

        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={23} />
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-4">{description}</p>
    </div>
  );
}

// "20 Nov 2026" from either YYYY-MM-DD or a full ISO timestamp; "—" when missing.
function formatDate(value?: string | null): string {
  if (!value) return "—";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// "5 min ago", "3 days ago"; "—" when there is no date.
function timeAgo(value?: string | null): string {
  if (!value) return "—";
  const t = new Date(value).getTime();
  if (Number.isNaN(t)) return "—";
  const secs = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (secs < 90) return "just now";
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} days ago`;
}

function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-lg font-semibold mt-0.5">{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
    </div>
  );
}

// "12.5 / 100 GB   87.5 GB left" with a small progress bar. Red above 90%, amber above 70%.
function UsageCell({
  used,
  limit,
  remaining,
}: {
  used?: number | null;
  limit?: number | null;
  remaining?: number | null;
}) {
  if (used == null) {
    return limit != null ? (
      <span className="text-gray-600">{limit} GB limit</span>
    ) : (
      <span className="text-gray-400">—</span>
    );
  }
  if (limit == null) {
    return (
      <span>
        {used} GB used <span className="text-gray-400">(unlimited)</span>
      </span>
    );
  }
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const bar = pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-500" : "bg-blue-500";
  return (
    <div className="min-w-[160px]">
      <div className="flex justify-between gap-3 text-xs mb-1">
        <span>
          {used} / {limit} GB
        </span>
        <span className="text-gray-500">{remaining ?? 0} GB left</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full">
        <div className={`h-1.5 rounded-full ${bar}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Table({
  columns,
  rows,
  emptyText = "No records found",
}: {
  columns: string[];
  rows: React.ReactNode[][];
  emptyText?: string;
}) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-gray-50 text-gray-500">
          <tr>
            {columns.map((column) => (
              <th key={column} className="px-5 py-4 whitespace-nowrap">
                {column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="text-center py-8 text-gray-400"
              >
                {emptyText}
              </td>
            </tr>
          ) : (
            rows.map((cells, idx) => (
              <tr key={idx} className="border-t hover:bg-gray-50">
                {cells.map((cell, cIdx) => (
                  <td key={cIdx} className="px-5 py-4 whitespace-nowrap">
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [page, setPage] = useState("Dashboard");
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const [dashboardData, setDashboardData] = useState<DashboardResponse>({
    stats: {
      totalCustomers: 0,
      activeSubscriptions: 0,
      totalRevenue: 0,
      expiringSoon: 0,
    },
    recentSubscriptions: [],
  });
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [accessKeys, setAccessKeys] = useState<AccessKeyItem[]>([]);
  const [monitoring, setMonitoring] = useState<ServerMonitoringData | null>(null);
  const [settingsInfo, setSettingsInfo] = useState<SettingsData | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"new" | "renew">("new");
  const [renewTarget, setRenewTarget] = useState<CustomerItem | null>(null);
  const [modalPlans, setModalPlans] = useState<PlanItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [keyDelivery, setKeyDelivery] = useState<KeyDelivery | null>(null);
  const [copied, setCopied] = useState("");
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [planSubmitting, setPlanSubmitting] = useState(false);
  const [planForm, setPlanForm] = useState({
    name: "",
    price: "",
    duration: "30",
    dataLimit: "",
  });
  const [form, setForm] = useState({
    full_name: "",
    phone_number: "",
    plan_id: "",
    amount: "",
    method: "Cash",
    server_id: "",
  });
  const [servers, setServers] = useState<ServerItem[]>([]);
  const [outlineKeys, setOutlineKeys] = useState<OutlineKeyItem[]>([]);
  const [modalServers, setModalServers] = useState<ServerItem[]>([]);
  const [serverModal, setServerModal] = useState<null | { mode: "add" | "edit"; id?: number }>(null);
  const [serverSubmitting, setServerSubmitting] = useState(false);
  const [serverForm, setServerForm] = useState({
    name: "",
    apiUrl: "",
    purchasedGB: "",
    resetDay: "",
  });

  const handleLogout = useCallback(() => {
    void api.logout();
    setUser(null);
  }, []);

  // Firebase remembers the session between visits and tells us whether someone is signed in.
  useEffect(() => {
    return subscribeAuth((u) => {
      setUser(u);
      setCheckingAuth(false);
    });
  }, []);

  const loadPageData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      switch (page) {
        case "Dashboard": {
          const [dash, mon] = await Promise.all([
            api.getDashboard(),
            api.getServerMonitoring(),
          ]);
          setDashboardData(dash);
          setMonitoring(mon);
          break;
        }
        case "Customers": {
          const list = await api.getCustomers(search);
          setCustomers(list);
          break;
        }
        case "Subscriptions": {
          const list = await api.getSubscriptions();
          setSubscriptions(list);
          break;
        }
        case "Plans": {
          const list = await api.getPlans();
          setPlans(list);
          break;
        }
        case "Payments": {
          const list = await api.getPayments();
          setPayments(list);
          break;
        }
        case "Access Keys": {
          const list = await api.getKeys();
          setAccessKeys(list);
          break;
        }
        case "Server Monitoring": {
          const [mon, serverList, keyList] = await Promise.all([
            api.getServerMonitoring(),
            api.getServers(),
            api.getOutlineKeys(),
          ]);
          setMonitoring(mon);
          setServers(serverList);
          setOutlineKeys(keyList);
          break;
        }
        case "Settings": {
          const [info, serverList] = await Promise.all([api.getSettings(), api.getServers()]);
          setSettingsInfo(info);
          setServers(serverList);
          break;
        }
        default:
          break;
      }
    } catch (err: unknown) {
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? (err as { status?: number }).status
          : undefined;
      if (status === 401) {
        handleLogout();
      } else {
        setError(err instanceof Error ? err.message : "Failed to load data");
      }
    } finally {
      setLoading(false);
    }
  }, [user, page, search, handleLogout]);

  useEffect(() => {
    loadPageData();
  }, [loadPageData]);

  function filterBySearch<T extends Record<string, unknown>>(list: T[]): T[] {
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) =>
      Object.values(item).some((v) => String(v ?? "").toLowerCase().includes(q))
    );
  }

  const emptyForm = {
    full_name: "",
    phone_number: "",
    plan_id: "",
    amount: "",
    method: "Cash",
    server_id: "",
  };

  async function openModal(mode: "new" | "renew", customer?: CustomerItem) {
    setError("");
    setModalMode(mode);
    setRenewTarget(customer ?? null);
    setForm(emptyForm);
    setShowModal(true);
    try {
      const [plans, serverList] = await Promise.all([
        api.getPlans(),
        mode === "new" ? api.getServers() : Promise.resolve([] as ServerItem[]),
      ]);
      setModalPlans(plans);

      const usable = (serverList as ServerItem[]).filter((sv) => sv.active);
      setModalServers(usable);
      // Pre-select the server with the most data left (first one if usage is unknown)
      const best = [...usable].sort((a, b) => (b.remainingGB ?? -1) - (a.remainingGB ?? -1))[0];
      if (best) setForm((f) => ({ ...f, server_id: String(best.id) }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load plans and servers");
    }
  }

  function closeModal() {
    setShowModal(false);
    setRenewTarget(null);
    setForm(emptyForm);
  }

  // Picking a plan pre-fills the amount with the plan price (still editable)
  function handlePlanChange(planId: string) {
    const plan = modalPlans.find((p) => String(p.id) === planId);
    setForm((f) => ({
      ...f,
      plan_id: planId,
      amount: plan ? String(plan.price) : f.amount,
    }));
  }

  async function handleSubmitCustomer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      const payment = {
        plan_id: Number(form.plan_id),
        amount: Number(form.amount),
        method: form.method,
      };

      if (modalMode === "renew" && renewTarget) {
        await api.renewCustomer(renewTarget.customer_id, payment);
        setNotice(
          `Renewal for ${renewTarget.full_name} recorded. Confirm the payment in Payments to extend the key.`
        );
      } else {
        await api.createCustomer({
          full_name: form.full_name,
          phone_number: form.phone_number,
          server_id: Number(form.server_id),
          ...payment,
        });
        setNotice(
          `${form.full_name} created. Confirm the payment in Payments to create the access key.`
        );
      }

      closeModal();
      await loadPageData();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : modalMode === "renew"
          ? "Failed to create renewal"
          : "Failed to create customer"
      );
    } finally {
      setSubmitting(false);
    }
  }

  // navigator.clipboard only works on HTTPS or localhost, so fall back to execCommand
  // for dashboards served over plain http://server-ip.
  async function copyText(text: string, id: string) {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    setCopied(ok ? id : "failed");
    setTimeout(() => setCopied(""), 2000);
  }

  async function handleConfirmPayment(paymentId: string | number) {
    setError("");
    try {
      const result = await api.confirmPayment(paymentId);
      setKeyDelivery({
        server: result?.server,
        customer: result?.customer,
        type: result?.type,
        accessUrl: result?.access_url ?? null,
        expiresAt: result?.expires_at ? String(result.expires_at).slice(0, 10) : undefined,
        simulated: Boolean(result?.simulated),
      });
      await loadPageData();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to confirm payment"
      );
    }
  }

  function openAddServer() {
    setError("");
    setServerForm({ name: "", apiUrl: "", purchasedGB: "", resetDay: "" });
    setServerModal({ mode: "add" });
  }

  function openEditServer(sv: ServerItem) {
    setError("");
    setServerForm({
      name: sv.name,
      apiUrl: "",
      purchasedGB: sv.purchasedGB != null ? String(sv.purchasedGB) : "",
      resetDay: sv.resetDay != null ? String(sv.resetDay) : "",
    });
    setServerModal({ mode: "edit", id: sv.id });
  }

  async function handleSubmitServer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!serverModal) return;
    setError("");
    setNotice("");
    setServerSubmitting(true);
    try {
      const purchasedGB = serverForm.purchasedGB === "" ? null : Number(serverForm.purchasedGB);
      const resetDay = serverForm.resetDay === "" ? null : Number(serverForm.resetDay);

      if (serverModal.mode === "add") {
        await api.createServer({
          name: serverForm.name.trim(),
          apiUrl: serverForm.apiUrl.trim(),
          purchasedGB,
          resetDay,
        });
        setNotice(`Server "${serverForm.name.trim()}" added.`);
      } else if (serverModal.id != null) {
        await api.updateServer(serverModal.id, {
          name: serverForm.name.trim(),
          purchasedGB,
          resetDay,
          // blank = keep the saved URL; filled = tested first, saved only if it works
          ...(serverForm.apiUrl.trim() ? { apiUrl: serverForm.apiUrl.trim() } : {}),
        });
        setNotice("Server updated.");
      }
      setServerModal(null);
      await loadPageData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save server");
    } finally {
      setServerSubmitting(false);
    }
  }

  async function handleToggleServer(sv: ServerItem) {
    setError("");
    setNotice("");
    try {
      await api.updateServer(sv.id, { active: !sv.active });
      setNotice(
        sv.active
          ? `"${sv.name}" disabled. It is hidden from the new-customer form; existing customers keep working.`
          : `"${sv.name}" enabled.`
      );
      await loadPageData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update server");
    }
  }

  async function handleCreatePlan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");
    setPlanSubmitting(true);
    try {
      const created = await api.createPlan({
        name: planForm.name.trim(),
        price: Number(planForm.price),
        duration: Number(planForm.duration),
        dataLimit: Number(planForm.dataLimit || 0), // 0 = unlimited
      });
      setNotice(`Plan "${created?.name ?? planForm.name}" created.`);
      setShowPlanModal(false);
      setPlanForm({ name: "", price: "", duration: "30", dataLimit: "" });
      await loadPageData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create plan");
    } finally {
      setPlanSubmitting(false);
    }
  }

  async function handleRevokeKey(keyId: string | number) {
    setError("");
    try {
      await api.revokeKey(keyId);
      await loadPageData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to revoke key");
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center text-sm">
        Checking session...
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} />
    );
  }

  function renderPage() {
    if (loading) {
      return (
        <div className="bg-white rounded-xl border p-8 text-center text-sm text-gray-500">
          Loading {page}...
        </div>
      );
    }

    switch (page) {
      case "Dashboard": {
        const { stats, recentSubscriptions } = dashboardData;
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">
                Welcome back, {user?.name}
              </h3>
              <p className="text-sm text-gray-500">
                Live data from Firebase and your Outline servers.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              <StatCard
                title="Total Customers"
                value={stats.totalCustomers}
                icon={Users}
                color="bg-blue-100 text-blue-600"
                description="Registered customers"
              />
              <StatCard
                title="Active Subscriptions"
                value={stats.activeSubscriptions}
                icon={CreditCard}
                color="bg-green-100 text-green-600"
                description="Currently active"
              />
              <StatCard
                title="Total Revenue"
                value={`${Number(stats.totalRevenue || 0).toLocaleString()} MMK`}
                icon={TrendingUp}
                color="bg-purple-100 text-purple-600"
                description="Confirmed payments"
              />
              <StatCard
                title="Expiring Soon"
                value={stats.expiringSoon}
                icon={Clock}
                color="bg-orange-100 text-orange-600"
                description="Subscriptions needing attention"
              />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
              <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
                <h3 className="font-semibold text-slate-800">
                  Recent Subscriptions
                </h3>
                <div className="overflow-x-auto mt-5">
                  <table className="w-full text-sm text-left">
                    <thead className="text-gray-500 border-b">
                      <tr>
                        <th className="py-3">ID</th>
                        <th>Customer</th>
                        <th>Plan</th>
                        <th>Expiry</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentSubscriptions.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-6 text-center text-gray-400"
                          >
                            No subscriptions yet
                          </td>
                        </tr>
                      ) : (
                        recentSubscriptions.map((item) => (
                          <tr key={item.id} className="border-b last:border-0">
                            <td className="py-4 font-medium">{item.id}</td>
                            <td>{item.customer}</td>
                            <td>{item.plan}</td>
                            <td>{item.expiryDate}</td>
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

              <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
                <h3 className="font-semibold text-slate-800">Server Status</h3>
                <div className="flex items-center gap-2 mt-5">
                  <span className="w-3 h-3 bg-green-500 rounded-full" />
                  <span className="text-sm font-medium text-green-600">
                    {monitoring?.vpnService || "Checking..."}
                  </span>
                </div>

                <div className="mt-6 space-y-5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Servers online</span>
                    <span className="font-medium">
                      {monitoring?.serversOnline || "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Data used</span>
                    <span className="font-medium">
                      {monitoring?.dataUsed || "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Last checked</span>
                    <span className="font-medium">
                      {monitoring?.lastChecked || "—"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }

      case "Customers":
        return (
          <div className="space-y-5">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-slate-800">
                Customer Management
              </h3>
              <button
                onClick={() => openModal("new")}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm"
              >
                <Plus size={18} /> Add Customer
              </button>
            </div>

            <Table
              columns={["ID", "Name", "Phone", "Server", "Plan", "Expires", "Data", "Status", "Action"]}
              rows={customers.map((c) => [
                c.customer_id,
                c.full_name,
                c.phone_number,
                c.server_name || "—",
                c.plan_name || "—",
                c.expires_at || "—",
                <UsageCell
                  key={`usage-${c.customer_id}`}
                  used={c.used_gb}
                  limit={c.limit_gb}
                  remaining={c.remaining_gb}
                />,
                <StatusBadge key={c.customer_id} status={c.status} />,
                <button
                  key={`renew-${c.customer_id}`}
                  onClick={() => openModal("renew", c)}
                  className="text-blue-600 font-medium hover:underline"
                >
                  Renew
                </button>,
              ])}
            />
          </div>
        );

      case "Subscriptions":
        return (
          <div className="space-y-5">
            <h3 className="font-semibold text-slate-800">
              Subscription Management
            </h3>
            <Table
              columns={["ID", "Customer", "Plan", "Start", "Expiry", "Status"]}
              rows={filterBySearch(
                subscriptions as unknown as Record<string, unknown>[]
              ).map((raw) => {
                const s = raw as unknown as SubscriptionItem;
                return [
                  s.id,
                  s.customer,
                  s.plan,
                  s.startDate,
                  s.expiryDate,
                  <StatusBadge key={s.id} status={s.status} />,
                ];
              })}
            />
          </div>
        );

      case "Plans":
        return (
          <div className="space-y-5">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-slate-800">Subscription Plans</h3>
              <button
                onClick={() => setShowPlanModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm"
              >
                <Plus size={18} /> Create Plan
              </button>
            </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filterBySearch(plans as unknown as Record<string, unknown>[]).map(
              (raw) => {
                const plan = raw as unknown as PlanItem;
                return (
                  <div
                    key={plan.id}
                    className="bg-white border rounded-xl p-6 shadow-sm"
                  >
                    <Package className="text-blue-600" size={28} />
                    <h3 className="font-bold text-xl mt-4">{plan.name}</h3>
                    <p className="text-3xl font-bold mt-3">
                      {Number(plan.price).toLocaleString()} MMK
                    </p>
                    <div className="text-sm text-gray-500 mt-4 space-y-2">
                      <p>Duration: {plan.duration} days</p>
                      <p>
                        Data Limit:{" "}
                        {Number(plan.dataLimit) > 0 ? `${plan.dataLimit} GB` : "Unlimited"}
                      </p>
                    </div>
                  </div>
                );
              }
            )}
          </div>
          </div>
        );

      case "Payments":
        return (
          <div className="space-y-5">
            <h3 className="font-semibold text-slate-800">Payment Management</h3>
            <Table
              columns={[
                "Payment ID",
                "Customer",
                "Plan",
                "Type",
                "Amount",
                "Method",
                "Date",
                "Status",
                "Action",
              ]}
              rows={filterBySearch(
                payments as unknown as Record<string, unknown>[]
              ).map((raw) => {
                const p = raw as unknown as PaymentItem;
                return [
                  p.id,
                  p.customer,
                  p.plan || "—",
                  p.type || "—",
                  `${Number(p.amount).toLocaleString()} MMK`,
                  p.method,
                  p.date,
                  <StatusBadge key={p.id} status={p.status} />,
                  p.status === "Pending" ? (
                    <button
                      key={`btn-${p.id}`}
                      onClick={() => handleConfirmPayment(p.id)}
                      className="text-blue-600 font-medium hover:underline"
                    >
                      Confirm
                    </button>
                  ) : (
                    "—"
                  ),
                ];
              })}
            />
          </div>
        );

      case "Access Keys":
        return (
          <div className="space-y-5">
            <h3 className="font-semibold text-slate-800">Outline Access Keys</h3>
            <Table
              columns={[
                "ID",
                "Customer",
                "Server",
                "Outline Key ID",
                "Data",
                "Access Link",
                "Status",
                "Action",
              ]}
              rows={filterBySearch(
                accessKeys as unknown as Record<string, unknown>[]
              ).map((raw) => {
                const k = raw as unknown as AccessKeyItem;
                return [
                  k.id,
                  k.customer,
                  k.server || "—",
                  k.outlineKeyId,
                  <UsageCell
                    key={`usage-${k.id}`}
                    used={k.usedGB}
                    limit={k.dataLimitGB && k.dataLimitGB > 0 ? k.dataLimitGB : null}
                    remaining={k.remainingGB}
                  />,
                  k.status === "Active" && k.accessUrl ? (
                    <button
                      key={`copy-${k.id}`}
                      onClick={() => copyText(k.accessUrl as string, `key-${k.id}`)}
                      className="text-blue-600 font-medium hover:underline inline-flex items-center gap-1"
                    >
                      <Copy size={14} />
                      {copied === `key-${k.id}` ? "Copied!" : "Copy link"}
                    </button>
                  ) : (
                    "—"
                  ),
                  <StatusBadge key={k.id} status={k.status} />,
                  k.status === "Active" ? (
                    <button
                      key={`rev-${k.id}`}
                      onClick={() => handleRevokeKey(k.id)}
                      className="text-red-600 font-medium hover:underline"
                    >
                      Revoke
                    </button>
                  ) : (
                    "—"
                  ),
                ];
              })}
            />
          </div>
        );

      case "Server Monitoring":
        return (
          <div className="space-y-8">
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
                <Icon className="text-blue-600" size={25} />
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
              const bar = pct == null ? "" : pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-500" : "bg-blue-500";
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
                    <StatusBadge status={!sv.active ? "Disabled" : sv.status || "Active"} />
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <Stat
                      label="Total data (purchased)"
                      value={sv.purchasedGB != null ? `${sv.purchasedGB} GB` : "Not set"}
                    />
                    <Stat label="Used" value={sv.usedGB != null ? `${sv.usedGB} GB` : "—"} />
                    <Stat label="Remaining" value={sv.remainingGB != null ? `${sv.remainingGB} GB` : "—"} />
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
                      Purchased data and reset day are not set. Add them in Settings, Edit, because Outline does
                      not know what your hosting plan includes.
                    </p>
                  )}
                </div>
              );
            })}
            <p className="text-xs text-gray-500">
              "Used" is the traffic Outline reports for all keys on the server. Outline reports it over a rolling
              window (about the last 30 days), so it can differ from your host's billing cycle.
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
              rows={filterBySearch(outlineKeys as unknown as Record<string, unknown>[]).map((raw) => {
                const k = raw as unknown as OutlineKeyItem;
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
                    <span key={`mon-dev-${id}`} className="text-gray-400" title="Outline did not report device info">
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
              "Devices" is Outline's estimate of the most devices connected to the key at the same time in the
              last 30 days. It counts devices but cannot say which devices they are, and it comes from an
              experimental Outline feature that needs a recent server version. Start and expiry dates are only
              known for keys the dashboard created.
            </p>
          </section>
          </div>
        );

      case "Settings":
        return (
          <div className="bg-white rounded-xl border p-6 space-y-4">
            <h3 className="font-semibold text-lg">System Settings</h3>
            <div className="border rounded-lg p-4 space-y-4">
              <div className="flex justify-between items-start gap-3">
                <div>
                  <p className="font-medium">Outline Servers</p>
                  <p className="text-sm text-gray-500">
                    {settingsInfo?.outlineServer?.configured
                      ? "At least one Outline server is connected."
                      : "No Outline server connected: keys are simulated and will not work."}
                  </p>
                </div>
                <button
                  onClick={openAddServer}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm shrink-0"
                >
                  <Plus size={18} /> Add Server
                </button>
              </div>

              <Table
                columns={["Name", "Host", "Status", "Active keys", "Data (used / purchased)", "Resets on", "Action"]}
                emptyText="No servers yet"
                rows={servers.map((sv) => [
                  sv.name,
                  sv.simulated ? "demo" : sv.host,
                  <StatusBadge
                    key={`st-${sv.id}`}
                    status={!sv.active ? "Disabled" : sv.status || "Active"}
                  />,
                  sv.activeKeys,
                  sv.purchasedGB == null && sv.usedGB == null ? (
                    "—"
                  ) : sv.purchasedGB == null ? (
                    `${sv.usedGB} GB used`
                  ) : (
                    <UsageCell
                      key={`data-${sv.id}`}
                      used={sv.usedGB}
                      limit={sv.purchasedGB}
                      remaining={sv.remainingGB}
                    />
                  ),
                  sv.resetDay != null ? `Day ${sv.resetDay}` : "—",
                  <div key={`act-${sv.id}`} className="flex gap-4">
                    <button
                      onClick={() => openEditServer(sv)}
                      className="text-blue-600 font-medium hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleToggleServer(sv)}
                      className="text-gray-600 font-medium hover:underline"
                    >
                      {sv.active ? "Disable" : "Enable"}
                    </button>
                  </div>,
                ])}
              />
              <p className="text-xs text-gray-500">
                "Used" is what the Outline server reports for all its keys. "Purchased" and "Resets on" are
                what you enter from your hosting plan, because Outline does not know them.
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="font-medium">Administrator Account</p>
              <p className="text-sm text-gray-500">
                {settingsInfo?.adminAccount?.email ||user?.email || "Admin"} — Firebase
                Authentication
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        page={page}
        setPage={setPage}
        open={open}
        setOpen={setOpen}
        user={user}
        onLogout={handleLogout}
      />

      <main className="flex-1 min-w-0">
        <Header
          page={page}
          search={search}
          setSearch={setSearch}
          setOpen={setOpen}
        />

        <div className="p-5 lg:p-8 max-w-[1600px] mx-auto space-y-4">
          {notice && (
            <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <CheckCircle size={18} />
                {notice}
              </span>
              <button onClick={() => setNotice("")} aria-label="Dismiss">
                <X size={16} />
              </button>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
              <ShieldAlert size={18} />
              <span>{error}</span>
            </div>
          )}

          {renderPage()}
        </div>
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">
                {modalMode === "renew" && renewTarget
                  ? `Renew: ${renewTarget.full_name}`
                  : "Add Customer"}
              </h3>
              <button onClick={closeModal}>
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmitCustomer} className="space-y-4">
              {modalMode === "new" &&
                (
                  [
                    ["full_name", "Full Name"],
                    ["phone_number", "Phone Number"],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-sm font-medium mb-2">
                      {label}
                    </label>
                    <input
                      required
                      type="text"
                      value={form[field]}
                      onChange={(e) =>
                        setForm({ ...form, [field]: e.target.value })
                      }
                      className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                ))}

              {modalMode === "new" && (
                <div>
                  <label className="block text-sm font-medium mb-2">Server</label>
                  <select
                    required
                    value={form.server_id}
                    onChange={(e) => setForm({ ...form, server_id: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Select a server</option>
                    {modalServers.map((sv) => (
                      <option key={sv.id} value={String(sv.id)}>
                        {sv.name}
                        {sv.simulated ? " (simulated)" : ""}
                        {sv.status === "Unreachable"
                          ? ": unreachable"
                          : sv.remainingGB != null
                          ? `: ${sv.remainingGB} GB left`
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-2">Plan</label>
                <select
                  required
                  value={form.plan_id}
                  onChange={(e) => handlePlanChange(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">Select a plan</option>
                  {modalPlans.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.name}: {Number(p.price).toLocaleString()} MMK /{" "}
                      {p.duration} days / {p.dataLimit} GB
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Amount (MMK)
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Method
                  </label>
                  <select
                    value={form.method}
                    onChange={(e) => setForm({ ...form, method: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    {["Cash", "Bank Transfer", "KBZPay", "WavePay"].map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="text-xs text-gray-500">
                The payment is saved as Pending. The access key is created
                {modalMode === "renew" ? " (or extended)" : ""} when you confirm
                it in Payments.
              </p>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 border rounded-lg py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-blue-600 disabled:opacity-60 text-white rounded-lg py-2"
                >
                  {submitting
                    ? "Saving..."
                    : modalMode === "renew"
                    ? "Save Renewal"
                    : "Save Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {serverModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">
                {serverModal.mode === "add" ? "Add Outline Server" : "Edit Server"}
              </h3>
              <button onClick={() => setServerModal(null)} aria-label="Close">
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmitServer} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Server name</label>
                <input
                  required
                  type="text"
                  value={serverForm.name}
                  onChange={(e) => setServerForm({ ...serverForm, name: e.target.value })}
                  placeholder="Outline Server Singapore"
                  className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Management API URL</label>
                <input
                  required={serverModal.mode === "add"}
                  type="password"
                  autoComplete="off"
                  value={serverForm.apiUrl}
                  onChange={(e) => setServerForm({ ...serverForm, apiUrl: e.target.value })}
                  placeholder={
                    serverModal.mode === "add" ? "https://IP:PORT/SECRET" : "Leave blank to keep the saved URL"
                  }
                  className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Secret. It is saved in your private Firestore database, which only the admins in
                  firestore.rules can read. It is never shown again here.
                </p>
              </div>

              {/* Outline uses a self-signed certificate. Each browser must accept it once. */}
              <div className="text-xs bg-blue-50 border border-blue-200 text-blue-800 rounded-lg p-3 space-y-2">
                <p>
                  First time on this browser? Outline uses a self-signed certificate, so open the server
                  once and accept the browser warning. Then press Save.
                </p>
                <button
                  type="button"
                  disabled={!/^https:\/\/[^/\s]+/.test(serverForm.apiUrl.trim())}
                  onClick={() => {
                    const u = serverForm.apiUrl.trim().replace(/\/+$/, "");
                    window.open(`${u}/server`, "_blank", "noopener,noreferrer");
                  }}
                  className="font-medium underline disabled:opacity-50 disabled:no-underline"
                >
                  Open server to trust its certificate
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-2">Purchased data (GB)</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={serverForm.purchasedGB}
                    onChange={(e) => setServerForm({ ...serverForm, purchasedGB: e.target.value })}
                    placeholder="e.g. 1000"
                    className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Resets on day</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    step="1"
                    value={serverForm.resetDay}
                    onChange={(e) => setServerForm({ ...serverForm, resetDay: e.target.value })}
                    placeholder="1 to 31"
                    className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <p className="text-xs text-gray-500">
                {serverModal.mode === "add"
                  ? "The dashboard connects to the server first and only saves it if the connection works."
                  : "If you fill in the URL, the dashboard connects with it first and saves it only if it works."}
              </p>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setServerModal(null)}
                  className="flex-1 border rounded-lg py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={serverSubmitting}
                  className="flex-1 bg-blue-600 disabled:opacity-60 text-white rounded-lg py-2"
                >
                  {serverSubmitting
                    ? serverModal.mode === "add"
                      ? "Connecting..."
                      : "Saving..."
                    : serverModal.mode === "add"
                    ? "Add Server"
                    : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPlanModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">Create Plan</h3>
              <button onClick={() => setShowPlanModal(false)} aria-label="Close">
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleCreatePlan} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Plan name</label>
                <input
                  required
                  type="text"
                  value={planForm.name}
                  onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-2">Price (MMK)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={planForm.price}
                    onChange={(e) => setPlanForm({ ...planForm, price: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Duration (days)</label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={planForm.duration}
                    onChange={(e) => setPlanForm({ ...planForm, duration: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Data limit (GB)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0 = unlimited"
                  value={planForm.dataLimit}
                  onChange={(e) => setPlanForm({ ...planForm, dataLimit: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Leave empty or 0 for unlimited data.
                </p>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowPlanModal(false)}
                  className="flex-1 border rounded-lg py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={planSubmitting}
                  className="flex-1 bg-blue-600 disabled:opacity-60 text-white rounded-lg py-2"
                >
                  {planSubmitting ? "Saving..." : "Save Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {keyDelivery && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">
                {keyDelivery.type === "Renewal"
                  ? "Renewal confirmed"
                  : "Payment confirmed: access key created"}
              </h3>
              <button onClick={() => setKeyDelivery(null)} aria-label="Close">
                <X size={21} />
              </button>
            </div>

            <p className="text-sm text-slate-600 mb-1">
              Customer: <span className="font-medium">{keyDelivery.customer || "—"}</span>
            </p>
            {keyDelivery.server && (
              <p className="text-sm text-slate-600 mb-1">
                Server: <span className="font-medium">{keyDelivery.server}</span>
              </p>
            )}
            {keyDelivery.expiresAt && (
              <p className="text-sm text-slate-600 mb-4">
                Active until: <span className="font-medium">{keyDelivery.expiresAt}</span>
              </p>
            )}

            {keyDelivery.simulated && (
              <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
                Outline is not connected, so this is a simulated link and will not work.
              </div>
            )}

            {keyDelivery.accessUrl ? (
              <>
                <label className="block text-sm font-medium mb-2">
                  Access link to send to the customer
                </label>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={keyDelivery.accessUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    className="flex-1 border rounded-lg px-3 py-2 text-sm font-mono bg-slate-50"
                  />
                  <button
                    onClick={() => copyText(keyDelivery.accessUrl as string, "modal")}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm inline-flex items-center gap-2"
                  >
                    <Copy size={16} />
                    {copied === "modal" ? "Copied!" : "Copy"}
                  </button>
                </div>
                {copied === "failed" && (
                  <p className="text-xs text-red-600 mt-2">
                    Could not copy automatically. Click the box and press Ctrl+C.
                  </p>
                )}
                <p className="text-xs text-slate-500 mt-3">
                  The customer pastes this link into the Outline app (Add server) to connect.
                  {keyDelivery.type === "Renewal"
                    ? " This is the same link they already use, so only resend it if they lost it."
                    : ""}{" "}
                  You can copy it again later from the Access Keys page.
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-600">
                No access link is stored for this key. Open it in Outline Manager instead.
              </p>
            )}

            <button
              onClick={() => setKeyDelivery(null)}
              className="mt-5 w-full border rounded-lg py-2"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}