import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api, subscribeAuth, type AuthUser } from "../services/api";
import { LoginScreen } from "../components/layout/LoginScreen";
import { AppShell } from "../components/layout/AppShell";
import type { AppPageContext } from "../types/AppPageContext";
import type {
  DashboardResponse, CustomerItem, SubscriptionItem, PlanItem, PaymentItem,
  AccessKeyItem, OutlineKeyItem, ServerItem, KeyDelivery, ServerMonitoringData, SettingsData,
} from "../types";
import { formatDate, timeAgo } from "../utils/date";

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

  async function handleSubmitCustomer(e: FormEvent<HTMLFormElement>) {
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

  async function handleSubmitServer(e: FormEvent<HTMLFormElement>) {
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

  async function handleCreatePlan(e: FormEvent<HTMLFormElement>) {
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


  const pageContext: AppPageContext = {
    user, dashboardData, monitoring, customers, openModal, subscriptions, filterBySearch,
    plans, setShowPlanModal, payments, handleConfirmPayment, accessKeys, handleRevokeKey,
    copied, copyText, servers, outlineKeys, formatDate, timeAgo, settingsInfo,
    showModal, modalMode, renewTarget, closeModal, handleSubmitCustomer, form, setForm,
    modalServers, modalPlans, handlePlanChange, submitting, serverModal, setServerModal,
    serverForm, setServerForm, handleSubmitServer, serverSubmitting, planForm,
    setPlanForm, showPlanModal, planSubmitting, handleCreatePlan, keyDelivery, setKeyDelivery,
    openAddServer, openEditServer, handleToggleServer,
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center text-sm">
        Checking session...
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} />;
  }

  return (
    <AppShell
      page={page}
      setPage={setPage}
      open={open}
      setOpen={setOpen}
      search={search}
      setSearch={setSearch}
      user={user}
      onLogout={handleLogout}
      notice={notice}
      onDismissNotice={() => setNotice("")}
      error={error}
      loading={loading}
      context={pageContext}
    />
  );
}
