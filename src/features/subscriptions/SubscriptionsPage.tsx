import { StatusBadge, DataTable as Table } from "../../components/ui";
import type { SubscriptionItem } from "../../types";
import type { AppPageContext } from "../../types/AppPageContext";

/** Subscriptions dashboard view. Business operations remain in the app controller/API layer. */
export function SubscriptionsPage({ context }: { context: AppPageContext }) {
  const { subscriptions, filterBySearch } = context;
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
}
