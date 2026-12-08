import type { AppPageContext } from "../types/AppPageContext";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { CustomersPage } from "../features/customers/CustomersPage";
import { SubscriptionsPage } from "../features/subscriptions/SubscriptionsPage";
import { PlansPage } from "../features/plans/PlansPage";
import { PaymentsPage } from "../features/payments/PaymentsPage";
import { AccessKeysPage } from "../features/access-keys/AccessKeysPage";
import { ServerMonitoringPage } from "../features/servers/ServerMonitoringPage";
import { SettingsPage } from "../features/settings/SettingsPage";

export function PageRenderer({
  page, loading, context,
}: { page: string; loading: boolean; context: AppPageContext }) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl border p-8 text-center text-sm text-gray-500">
        Loading {page}...
      </div>
    );
  }

  switch (page) {
    case "Dashboard": return <DashboardPage context={context} />;
    case "Customers": return <CustomersPage context={context} />;
    case "Subscriptions": return <SubscriptionsPage context={context} />;
    case "Plans": return <PlansPage context={context} />;
    case "Payments": return <PaymentsPage context={context} />;
    case "Access Keys": return <AccessKeysPage context={context} />;
    case "Server Monitoring": return <ServerMonitoringPage context={context} />;
    case "Settings": return <SettingsPage context={context} />;
    default: return null;
  }
}
