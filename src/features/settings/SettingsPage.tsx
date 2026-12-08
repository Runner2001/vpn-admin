import { Plus } from "lucide-react";
import { StatusBadge, UsageCell, DataTable as Table } from "../../components/ui";
import type { AppPageContext } from "../../types/AppPageContext";

/** Settings dashboard view. Business operations remain in the app controller/API layer. */
export function SettingsPage({ context }: { context: AppPageContext }) {
  const { user, settingsInfo, servers, openAddServer, openEditServer, handleToggleServer } = context;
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
}
