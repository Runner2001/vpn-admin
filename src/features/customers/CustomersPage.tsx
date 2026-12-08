import { Plus } from "lucide-react";
import { StatusBadge, UsageCell, DataTable as Table } from "../../components/ui";
import type { AppPageContext } from "../../types/AppPageContext";

/** Customers dashboard view. Business operations remain in the app controller/API layer. */
export function CustomersPage({ context }: { context: AppPageContext }) {
  const { customers, openModal } = context;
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
}
