import { StatusBadge, DataTable as Table } from "../../components/ui";
import type { PaymentItem } from "../../types";
import type { AppPageContext } from "../../types/AppPageContext";

/** Payments dashboard view. Business operations remain in the app controller/API layer. */
export function PaymentsPage({ context }: { context: AppPageContext }) {
  const { payments, handleConfirmPayment, filterBySearch } = context;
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
}
