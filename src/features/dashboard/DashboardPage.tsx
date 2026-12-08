import { Users, CreditCard, Clock, TrendingUp } from "lucide-react";
import { StatusBadge, StatCard } from "../../components/ui";
import type { AppPageContext } from "../../types/AppPageContext";

/** Dashboard dashboard view. Business operations remain in the app controller/API layer. */
export function DashboardPage({ context }: { context: AppPageContext }) {
  const { dashboardData, monitoring, user } = context;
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
