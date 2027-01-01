import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { api, subscribeAuth, type AuthUser } from "./services/api";
import { getPageTitleKey, routeUsesSearch } from "./utils/navigation";
import { typographyClass } from "./i18n/typography";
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
  const [noticeState, setNoticeState] = useState<{ path: string; text: string } | null>(null);
  const [errorState, setErrorState] = useState<{ path: string; text: string } | null>(null);
  const { language, t } = useTranslation();

  const location = useLocation();
  const [sidebarState, setSidebarState] = useState<{ path: string; open: boolean }>({
    path: location.pathname,
    open: false,
  });
  const [searchState, setSearchState] = useState<{ path: string; value: string }>({
    path: location.pathname,
    value: "",
  });

  // Reset route-scoped UI state during render when the route changes so it cannot
  // reappear when navigating back to a previously visited route.
  if (sidebarState.path !== location.pathname) {
    setSidebarState({ path: location.pathname, open: false });
  }
  if (searchState.path !== location.pathname) {
    setSearchState({ path: location.pathname, value: "" });
  }

  const pageTitle = t(getPageTitleKey(location.pathname));
  const showSearch = routeUsesSearch(location.pathname);
  const sidebarOpen = sidebarState.path === location.pathname && sidebarState.open;
  const setSidebarOpen = useCallback(
    (open: boolean) => setSidebarState({ path: location.pathname, open }),
    [location.pathname]
  );
  const search = searchState.path === location.pathname ? searchState.value : "";
  const setSearch = useCallback(
    (value: string) => setSearchState({ path: location.pathname, value }),
    [location.pathname]
  );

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
    <div className="min-h-screen bg-[var(--color-background-canvas)]">
      <Header
        search={search}
        setSearch={setSearch}
        showSearch={showSearch}
        setOpen={setSidebarOpen}
        user={user}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0">
        <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-[1600px] space-y-ds-4 p-ds-5 min-[1200px]:p-ds-8">
            <h1 className={`${typographyClass(language, "headingSmall")} text-[var(--color-text-primary)]`}>
              {pageTitle}
            </h1>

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
    </div>
  );
}
