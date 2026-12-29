import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { api, type AuthUser } from "../services/api";
import type { ServerItem, SettingsData } from "../types";
import { Table } from "../components/ui/Table";
import { StatusBadge } from "../components/ui/StatusBadge";
import { UsageCell } from "../components/ui/UsageCell";
import { LoadingCard } from "../components/ui/LoadingCard";
import { Button } from "../components/ui/Button";
import { ServerConnectionAlert } from "../components/ui/ServerConnectionAlert";
import { ServerModal } from "../components/modals/ServerModal";

interface SettingsPageProps {
  user: AuthUser;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onAuthError: () => void;
}

/**
 * System settings: manage Outline servers (Add/Edit/Enable/Disable) and view admin account info.
 */
export default function SettingsPage({
  user,
  onNotice,
  onError,
  onAuthError,
}: SettingsPageProps) {
  const [settingsInfo, setSettingsInfo] = useState<SettingsData | null>(null);
  const [servers, setServers] = useState<ServerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [serverModal, setServerModal] = useState<null | {
    mode: "add" | "edit";
    server?: ServerItem;
  }>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [info, serverList] = await Promise.all([api.getSettings(), api.getServers()]);
        if (cancelled) return;
        setSettingsInfo(info);
        setServers(serverList);
      } catch (err: unknown) {
        if (cancelled) return;
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 401) onAuthError();
        else onError(err instanceof Error ? err.message : "Failed to load settings");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey, onAuthError, onError]);

  async function handleToggleServer(sv: ServerItem) {
    onError("");
    onNotice("");
    try {
      await api.updateServer(sv.id, { active: !sv.active });
      onNotice(
        sv.active
          ? `"${sv.name}" disabled. It is hidden from the new-customer form; existing customers keep working.`
          : `"${sv.name}" enabled.`
      );
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to update server");
    }
  }

  if (loading) return <LoadingCard label="Settings" />;

  return (
    <div className="space-y-4">
      <ServerConnectionAlert servers={servers} onRetry={() => setRefreshKey((k) => k + 1)} />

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
          <Button
            variant="primary"
            onClick={() => {
              onError("");
              setServerModal({ mode: "add" });
            }}
            className="shrink-0"
            leadingIcon={<Plus size={16} />}
          >
            Add Server
          </Button>
        </div>

        <Table
          columns={[
            "Name",
            "Host",
            "Status",
            "Active keys",
            "Data (used / purchased)",
            "Resets on",
            "Action",
          ]}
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
              {sv.status === "Unreachable" && sv.trustUrl && (
                <button
                  onClick={() => window.open(sv.trustUrl!, "_blank", "noopener,noreferrer")}
                  className="text-amber-600 font-medium hover:underline"
                  title="Open the server once in this browser and accept its self-signed certificate"
                >
                  Trust cert
                </button>
              )}
              <button
                onClick={() => {
                  onError("");
                  setServerModal({ mode: "edit", server: sv });
                }}
                className="text-[var(--color-text-link)] font-medium hover:underline"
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
          &quot;Used&quot; is what the Outline server reports for all its keys. &quot;Purchased&quot;
          and &quot;Resets on&quot; are what you enter from your hosting plan, because Outline does
          not know them.
        </p>
      </div>

      <div className="border rounded-lg p-4">
        <p className="font-medium">Administrator Account</p>
        <p className="text-sm text-gray-500">
          {settingsInfo?.adminAccount?.email || user.email || "Admin"} — Firebase Authentication
        </p>
      </div>

      {serverModal && (
        <ServerModal
          mode={serverModal.mode}
          server={serverModal.server}
          onClose={() => setServerModal(null)}
          onError={onError}
          onSuccess={(msg) => {
            onNotice(msg);
            setServerModal(null);
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
      </div>
    </div>
  );
}
