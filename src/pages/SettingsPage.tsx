import { UsersPermissions } from "./staff/UsersPermissions";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { getSettings, listServers, updateServer, type AuthUser } from "../services/api";
import type { ServerItem, SettingsData } from "../types";
import { Table } from "../components/ui/Table";
import { StatusBadge } from "../components/ui/StatusBadge";
import { UsageCell } from "../components/ui/UsageCell";
import { LoadingCard } from "../components/ui/LoadingCard";
import { Button } from "../components/ui/Button";
import { ServerConnectionAlert } from "../components/ui/ServerConnectionAlert";
import { ServerModal } from "../components/modals/ServerModal";
import { useTranslation } from "../i18n/useTranslation";
import { translateError } from "../i18n/errorMessages";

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
  const { t } = useTranslation();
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
        const [info, serverList] = await Promise.all([getSettings(), listServers()]);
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
        else onError(translateError(err, "settings.loadFailed", t));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey, onAuthError, onError, t]);

  async function handleToggleServer(sv: ServerItem) {
    onError("");
    onNotice("");
    try {
      await updateServer(sv.id, { active: !sv.active });
      onNotice(
        sv.active
          ? t("settings.disabledNotice", { name: sv.name })
          : t("settings.enabledNotice", { name: sv.name })
      );
      setRefreshKey((k) => k + 1);
    } catch (err: unknown) {
      onError(translateError(err, "settings.updateFailed", t));
    }
  }

  if (loading) return <LoadingCard label={t("nav.settings")} />;

  return (
    <div className="space-y-4">
      <UsersPermissions />
      <ServerConnectionAlert servers={servers} onRetry={() => setRefreshKey((k) => k + 1)} />

      <div className="bg-white rounded-xl border p-6 space-y-4">
        <h3 className="font-semibold text-lg">{t("settings.systemSettings")}</h3>
        <div className="border rounded-lg p-4 space-y-4">
          <div className="flex justify-between items-start gap-3">
            <div>
              <p className="font-medium">{t("settings.outlineServers")}</p>
              <p className="text-sm text-gray-500">
                {settingsInfo?.outlineServer?.configured
                  ? t("settings.connected")
                  : t("settings.notConnected")}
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
              {t("settings.addServer")}
            </Button>
          </div>

          <Table
            columns={[
              t("settings.col.name"),
              t("settings.col.host"),
              t("settings.col.status"),
              t("settings.col.activeKeys"),
              t("settings.col.data"),
              t("settings.col.resetsOn"),
              t("settings.col.action"),
            ]}
            emptyText={t("settings.noServers")}
            rows={servers.map((sv) => [
              sv.name,
              sv.simulated ? t("settings.demo") : sv.host,
              <StatusBadge
                key={`st-${sv.id}`}
                status={!sv.active ? "Disabled" : sv.status || "Active"}
              />,
              sv.activeKeys,
              sv.purchasedGB == null && sv.usedGB == null ? (
                "—"
              ) : sv.purchasedGB == null ? (
                t("settings.usedGB", { used: sv.usedGB ?? 0 })
              ) : (
                <UsageCell
                  key={`data-${sv.id}`}
                  used={sv.usedGB}
                  limit={sv.purchasedGB}
                  remaining={sv.remainingGB}
                />
              ),
              sv.resetDay != null ? t("monitoring.dayN", { day: sv.resetDay }) : "—",
              <div key={`act-${sv.id}`} className="flex gap-4">
                {sv.status === "Unreachable" && sv.trustUrl && (
                  <button
                    onClick={() => window.open(sv.trustUrl!, "_blank", "noopener,noreferrer")}
                    className="text-amber-600 font-medium hover:underline"
                    title={t("monitoring.trustTitle")}
                  >
                    {t("settings.trustCert")}
                  </button>
                )}
                <button
                  onClick={() => {
                    onError("");
                    setServerModal({ mode: "edit", server: sv });
                  }}
                  className="text-[var(--color-text-link)] font-medium hover:underline"
                >
                  {t("common.edit")}
                </button>
                <button
                  onClick={() => handleToggleServer(sv)}
                  className="text-gray-600 font-medium hover:underline"
                >
                  {sv.active ? t("settings.disable") : t("settings.enable")}
                </button>
              </div>,
            ])}
          />
          <p className="text-xs text-gray-500">{t("settings.serversNote")}</p>
        </div>

        <div className="border rounded-lg p-4">
          <p className="font-medium">{t("settings.adminAccount")}</p>
          <p className="text-sm text-gray-500">
            {settingsInfo?.adminAccount?.email || user.email || t("settings.adminFallback")} —
            {t("settings.firebaseAuthentication")}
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
