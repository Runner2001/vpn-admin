import { Package, Plus } from "lucide-react";
import type { PlanItem } from "../../types";
import type { AppPageContext } from "../../types/AppPageContext";

/** Plans dashboard view. Business operations remain in the app controller/API layer. */
export function PlansPage({ context }: { context: AppPageContext }) {
  const { plans, setShowPlanModal, filterBySearch } = context;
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
}
