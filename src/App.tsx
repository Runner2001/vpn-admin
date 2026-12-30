import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { api, subscribeAuth, type AuthUser } from "./services/api";
import { getPageTitleKey } from "./utils/navigation";
import { useTranslation } from "./i18n/useTranslation";
import { LoginScreen } from "./components/auth/LoginScreen";
import { Sidebar } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { AlertBanner } from "./components/ui/AlertBanner";
import { LoadingCard } from "./components/ui/LoadingCard";
import CustomerUsagePage from "./pages/CustomerUsagePage";

// Lazy-load page bundles so initial load stays small and fast
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const CustomersPage = lazy(() => import("./pages/CustomersPage"));
const SubscriptionsPage = lazy(() => import("./pages/SubscriptionsPage"));
const PlansPage = lazy(() => import("./pages/PlansPage"));
const PaymentsPage = lazy(() => import("./pages/PaymentsPage"));
const AccessKeysPage = lazy(() => import("./pages/AccessKeysPage"));
const MonitoringPage = lazy(() => import("./pages/MonitoringPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const MessagesPage = lazy(() => import("./pages/MessagesPage"));

/**
 * Root application shell:
 * 1. Subscribes to Firebase Auth state and gates access behind `LoginScreen`.
 * 2. Renders the persistent `Sidebar` + `Header` layout and dismissible feedback banners.
 * 3. Routes to lazy-loaded page components via `react-router-dom`.
 */
export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [noticeState, setNoticeState] = useState<{ path: string; text: string } | null>(null);
  const [errorState, setErrorState] = useState<{ path: string; text: string } | null>(null);
  const { t } = useTranslation();

  const location = useLocation();
  const pageTitle = t(getPageTitleKey(location.pathname));

  const notice = noticeState?.path === location.pathname ? noticeState.text : "";
  const error = errorState?.path === location.pathname ? errorState.text : "";

  const setNotice = useCallback(
    (text: string) => setNoticeState(text ? { path: location.pathname, text } : null),
    [location.pathname]
  );
  const setError = useCallback(
    (text: string) => setErrorState(text ? { path: location.pathname, text } : null),
    [location.pathname]
  );

  const handleLogout = useCallback(() => {
    void api.logout();
    setUser(null);
  }, []);

  // Firebase remembers the session between visits and notifies us of auth changes.
  useEffect(() => {
    return subscribeAuth((u) => {
      setUser(u);
      setCheckingAuth(false);
    });
  }, []);

  if (location.pathname.startsWith("/usage/")) {
    const token = location.pathname.slice("/usage/".length).replace(/\/$/, "");
    return token ? (
      <CustomerUsagePage token={decodeURIComponent(token)} />
    ) : (
      <CustomerUsagePage token="" />
    );
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center text-sm">
        {t("app.checkingSession")}
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} user={user} onLogout={handleLogout} />

      <main className="flex-1 min-w-0">
        <Header
          title={pageTitle}
          search={search}
          setSearch={setSearch}
          setOpen={setSidebarOpen}
        />

        <div className="p-5 lg:p-8 max-w-[1600px] mx-auto space-y-4">
          <AlertBanner type="success" message={notice} onDismiss={() => setNotice("")} />
          <AlertBanner type="error" message={error} onDismiss={() => setError("")} />

          <Suspense fallback={<LoadingCard label={pageTitle} />}>
            <Routes>
              <Route
                path="/"
                element={
                  <DashboardPage user={user} onError={setError} onAuthError={handleLogout} />
                }
              />
              <Route
                path="/customers"
                element={
                  <CustomersPage
                    search={search}
                    onNotice={setNotice}
                    onError={setError}
                    onAuthError={handleLogout}
                  />
                }
              />
              <Route
                path="/subscriptions"
                element={
                  <SubscriptionsPage
                    search={search}
                    onNotice={setNotice}
                    onError={setError}
                    onAuthError={handleLogout}
                  />
                }
              />
              <Route
                path="/plans"
                element={
                  <PlansPage
                    search={search}
                    onNotice={setNotice}
                    onError={setError}
                    onAuthError={handleLogout}
                  />
                }
              />
              <Route
                path="/payments"
                element={
                  <PaymentsPage
                    search={search}
                    onNotice={setNotice}
                    onError={setError}
                    onAuthError={handleLogout}
                  />
                }
              />
              <Route
                path="/access-keys"
                element={
                  <AccessKeysPage
                    search={search}
                    onNotice={setNotice}
                    onError={setError}
                    onAuthError={handleLogout}
                  />
                }
              />
              <Route
                path="/monitoring"
                element={
                  <MonitoringPage search={search} onError={setError} onAuthError={handleLogout} />
                }
              />
              <Route
                path="/messages"
                element={
                  <MessagesPage
                    search={search}
                    onNotice={setNotice}
                    onError={setError}
                    onAuthError={handleLogout}
                  />
                }
              />
              <Route
                path="/settings"
                element={
                  <SettingsPage
                    user={user}
                    onNotice={setNotice}
                    onError={setError}
                    onAuthError={handleLogout}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </div>
      </main>
    </div>
  );
}
