import { Copy, X } from "lucide-react";
import type { AppPageContext } from "../types/AppPageContext";

/** Customer, server, plan and access-key delivery dialogs. */
export function AppModals({ context }: { context: AppPageContext }) {
  const { showModal, modalMode, renewTarget, closeModal, handleSubmitCustomer, form, setForm, modalServers, serverForm, setServerForm, serverModal, setServerModal, handleSubmitServer, serverSubmitting, submitting, modalPlans, handlePlanChange, planForm, setPlanForm, showPlanModal, setShowPlanModal, planSubmitting, handleCreatePlan, keyDelivery, setKeyDelivery, copyText, copied } = context;
  return (
    <>
            {showModal && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl w-full max-w-md p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-lg">
                      {modalMode === "renew" && renewTarget
                        ? `Renew: ${renewTarget.full_name}`
                        : "Add Customer"}
                    </h3>
                    <button onClick={closeModal}>
                      <X size={21} />
                    </button>
                  </div>

                  <form onSubmit={handleSubmitCustomer} className="space-y-4">
                    {modalMode === "new" &&
                      (
                        [
                          ["full_name", "Full Name"],
                          ["phone_number", "Phone Number"],
                        ] as const
                      ).map(([field, label]) => (
                        <div key={field}>
                          <label className="block text-sm font-medium mb-2">
                            {label}
                          </label>
                          <input
                            required
                            type="text"
                            value={form[field]}
                            onChange={(e) =>
                              setForm({ ...form, [field]: e.target.value })
                            }
                            className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      ))}

                    {modalMode === "new" && (
                      <div>
                        <label className="block text-sm font-medium mb-2">Server</label>
                        <select
                          required
                          value={form.server_id}
                          onChange={(e) => setForm({ ...form, server_id: e.target.value })}
                          className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                          <option value="">Select a server</option>
                          {modalServers.map((sv) => (
                            <option key={sv.id} value={String(sv.id)}>
                              {sv.name}
                              {sv.simulated ? " (simulated)" : ""}
                              {sv.status === "Unreachable"
                                ? ": unreachable"
                                : sv.remainingGB != null
                                ? `: ${sv.remainingGB} GB left`
                                : ""}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium mb-2">Plan</label>
                      <select
                        required
                        value={form.plan_id}
                        onChange={(e) => handlePlanChange(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="">Select a plan</option>
                        {modalPlans.map((p) => (
                          <option key={p.id} value={String(p.id)}>
                            {p.name}: {Number(p.price).toLocaleString()} MMK /{" "}
                            {p.duration} days / {p.dataLimit} GB
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Amount (MMK)
                        </label>
                        <input
                          required
                          type="number"
                          min="1"
                          value={form.amount}
                          onChange={(e) => setForm({ ...form, amount: e.target.value })}
                          className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Method
                        </label>
                        <select
                          value={form.method}
                          onChange={(e) => setForm({ ...form, method: e.target.value })}
                          className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                          {["Cash", "Bank Transfer", "KBZPay", "WavePay"].map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <p className="text-xs text-gray-500">
                      The payment is saved as Pending. The access key is created
                      {modalMode === "renew" ? " (or extended)" : ""} when you confirm
                      it in Payments.
                    </p>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={closeModal}
                        className="flex-1 border rounded-lg py-2"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 bg-blue-600 disabled:opacity-60 text-white rounded-lg py-2"
                      >
                        {submitting
                          ? "Saving..."
                          : modalMode === "renew"
                          ? "Save Renewal"
                          : "Save Customer"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {serverModal && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-lg">
                      {serverModal.mode === "add" ? "Add Outline Server" : "Edit Server"}
                    </h3>
                    <button onClick={() => setServerModal(null)} aria-label="Close">
                      <X size={21} />
                    </button>
                  </div>

                  <form onSubmit={handleSubmitServer} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Server name</label>
                      <input
                        required
                        type="text"
                        value={serverForm.name}
                        onChange={(e) => setServerForm({ ...serverForm, name: e.target.value })}
                        placeholder="Outline Server Singapore"
                        className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Management API URL</label>
                      <input
                        required={serverModal.mode === "add"}
                        type="password"
                        autoComplete="off"
                        value={serverForm.apiUrl}
                        onChange={(e) => setServerForm({ ...serverForm, apiUrl: e.target.value })}
                        placeholder={
                          serverModal.mode === "add" ? "https://IP:PORT/SECRET" : "Leave blank to keep the saved URL"
                        }
                        className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Secret. It is saved in your private Firestore database, which only the admins in
                        firestore.rules can read. It is never shown again here.
                      </p>
                    </div>

                    {/* Outline uses a self-signed certificate. Each browser must accept it once. */}
                    <div className="text-xs bg-blue-50 border border-blue-200 text-blue-800 rounded-lg p-3 space-y-2">
                      <p>
                        First time on this browser? Outline uses a self-signed certificate, so open the server
                        once and accept the browser warning. Then press Save.
                      </p>
                      <button
                        type="button"
                        disabled={!/^https:\/\/[^/\s]+/.test(serverForm.apiUrl.trim())}
                        onClick={() => {
                          const u = serverForm.apiUrl.trim().replace(/\/+$/, "");
                          window.open(`${u}/server`, "_blank", "noopener,noreferrer");
                        }}
                        className="font-medium underline disabled:opacity-50 disabled:no-underline"
                      >
                        Open server to trust its certificate
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium mb-2">Purchased data (GB)</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={serverForm.purchasedGB}
                          onChange={(e) => setServerForm({ ...serverForm, purchasedGB: e.target.value })}
                          placeholder="e.g. 1000"
                          className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Resets on day</label>
                        <input
                          type="number"
                          min="1"
                          max="31"
                          step="1"
                          value={serverForm.resetDay}
                          onChange={(e) => setServerForm({ ...serverForm, resetDay: e.target.value })}
                          placeholder="1 to 31"
                          className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <p className="text-xs text-gray-500">
                      {serverModal.mode === "add"
                        ? "The dashboard connects to the server first and only saves it if the connection works."
                        : "If you fill in the URL, the dashboard connects with it first and saves it only if it works."}
                    </p>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={() => setServerModal(null)}
                        className="flex-1 border rounded-lg py-2"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={serverSubmitting}
                        className="flex-1 bg-blue-600 disabled:opacity-60 text-white rounded-lg py-2"
                      >
                        {serverSubmitting
                          ? serverModal.mode === "add"
                            ? "Connecting..."
                            : "Saving..."
                          : serverModal.mode === "add"
                          ? "Add Server"
                          : "Save"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {showPlanModal && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl w-full max-w-md p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-lg">Create Plan</h3>
                    <button onClick={() => setShowPlanModal(false)} aria-label="Close">
                      <X size={21} />
                    </button>
                  </div>

                  <form onSubmit={handleCreatePlan} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Plan name</label>
                      <input
                        required
                        type="text"
                        value={planForm.name}
                        onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                        className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium mb-2">Price (MMK)</label>
                        <input
                          required
                          type="number"
                          min="0"
                          value={planForm.price}
                          onChange={(e) => setPlanForm({ ...planForm, price: e.target.value })}
                          className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Duration (days)</label>
                        <input
                          required
                          type="number"
                          min="1"
                          step="1"
                          value={planForm.duration}
                          onChange={(e) => setPlanForm({ ...planForm, duration: e.target.value })}
                          className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Data limit (GB)</label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0 = unlimited"
                        value={planForm.dataLimit}
                        onChange={(e) => setPlanForm({ ...planForm, dataLimit: e.target.value })}
                        className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Leave empty or 0 for unlimited data.
                      </p>
                    </div>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={() => setShowPlanModal(false)}
                        className="flex-1 border rounded-lg py-2"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={planSubmitting}
                        className="flex-1 bg-blue-600 disabled:opacity-60 text-white rounded-lg py-2"
                      >
                        {planSubmitting ? "Saving..." : "Save Plan"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {keyDelivery && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl w-full max-w-lg p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg">
                      {keyDelivery.type === "Renewal"
                        ? "Renewal confirmed"
                        : "Payment confirmed: access key created"}
                    </h3>
                    <button onClick={() => setKeyDelivery(null)} aria-label="Close">
                      <X size={21} />
                    </button>
                  </div>

                  <p className="text-sm text-slate-600 mb-1">
                    Customer: <span className="font-medium">{keyDelivery.customer || "—"}</span>
                  </p>
                  {keyDelivery.server && (
                    <p className="text-sm text-slate-600 mb-1">
                      Server: <span className="font-medium">{keyDelivery.server}</span>
                    </p>
                  )}
                  {keyDelivery.expiresAt && (
                    <p className="text-sm text-slate-600 mb-4">
                      Active until: <span className="font-medium">{keyDelivery.expiresAt}</span>
                    </p>
                  )}

                  {keyDelivery.simulated && (
                    <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
                      Outline is not connected, so this is a simulated link and will not work.
                    </div>
                  )}

                  {keyDelivery.accessUrl ? (
                    <>
                      <label className="block text-sm font-medium mb-2">
                        Access link to send to the customer
                      </label>
                      <div className="flex gap-2">
                        <input
                          readOnly
                          value={keyDelivery.accessUrl}
                          onFocus={(e) => e.currentTarget.select()}
                          className="flex-1 border rounded-lg px-3 py-2 text-sm font-mono bg-slate-50"
                        />
                        <button
                          onClick={() => copyText(keyDelivery.accessUrl as string, "modal")}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm inline-flex items-center gap-2"
                        >
                          <Copy size={16} />
                          {copied === "modal" ? "Copied!" : "Copy"}
                        </button>
                      </div>
                      {copied === "failed" && (
                        <p className="text-xs text-red-600 mt-2">
                          Could not copy automatically. Click the box and press Ctrl+C.
                        </p>
                      )}
                      <p className="text-xs text-slate-500 mt-3">
                        The customer pastes this link into the Outline app (Add server) to connect.
                        {keyDelivery.type === "Renewal"
                          ? " This is the same link they already use, so only resend it if they lost it."
                          : ""}{" "}
                        You can copy it again later from the Access Keys page.
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-slate-600">
                      No access link is stored for this key. Open it in Outline Manager instead.
                    </p>
                  )}

                  <button
                    onClick={() => setKeyDelivery(null)}
                    className="mt-5 w-full border rounded-lg py-2"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
    </>
  );
}
