import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Loader2,
  Plug,
  RefreshCw,
  ShieldAlert,
  X,
  XCircle,
} from "lucide-react";
import type { ChannelsResponse, MessagingProvider } from "../../types/messaging";
import { isMessagingApiConfigured, messagingApi, PROVIDER_LABELS } from "../../services/messaging";
import { AlertBanner } from "../ui/AlertBanner";
import { StatusBadge } from "../ui/StatusBadge";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { ProviderIcon } from "./ProviderIcon";
import { useTranslation } from "../../i18n/useTranslation";
import { translateError } from "../../i18n/errorMessages";
import type { TranslationKey } from "../../i18n/translations";

interface ChannelSettingsModalProps {
  channelsInfo: ChannelsResponse | null;
  loading: boolean;
  refreshError: string | null;
  onRefresh: () => Promise<void>;
  onClose: () => void;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
}

const PERMISSION_LABELS: Array<{ key: string; labelKey: TranslationKey }> = [
  { key: "can_reply", labelKey: "channels.permission.canReply" },
  { key: "can_read_messages", labelKey: "channels.permission.canRead" },
  { key: "can_delete_sent_messages", labelKey: "channels.permission.canDeleteSent" },
  { key: "can_delete_all_messages", labelKey: "channels.permission.canDeleteAll" },
];

function formatWhen(iso: string | null | undefined, locale: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(locale);
}

function ChecklistRow({
  label,
  ok,
  detail,
}: {
  label: string;
  ok: boolean;
  detail: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="flex items-center gap-2 text-slate-600">
        {ok ? (
          <CheckCircle2 size={14} className="shrink-0 text-green-600" />
        ) : (
          <XCircle size={14} className="shrink-0 text-slate-300" />
        )}
        {label}
      </span>
      <span className={`text-right ${ok ? "text-slate-700" : "text-slate-400"}`}>{detail}</span>
    </div>
  );
}

export function ChannelSettingsModal({
  channelsInfo,
  loading,
  refreshError,
  onRefresh,
  onClose,
  onNotice,
  onError,
}: ChannelSettingsModalProps) {
  const { t, language } = useTranslation();
  const locale = language === "my" ? "my-MM" : "en-GB";
  const [botToken, setBotToken] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [refreshingBusiness, setRefreshingBusiness] = useState(false);
  const [localError, setLocalError] = useState("");
  const [localNotice, setLocalNotice] = useState("");

  const telegram = channelsInfo?.capabilities?.telegram;
  const telegramChannel = channelsInfo?.channels?.find(
    (channel) => channel.provider === "telegram" && channel.status === "connected"
  );
  const businessConnections = (channelsInfo?.businessConnections || []).filter(
    (connection) => connection.provider === "telegram"
  );
  const enabledBusiness = businessConnections.filter((connection) => connection.isEnabled);
  const primaryBusiness = enabledBusiness[0] || null;
  const webhookUrl =
    telegramChannel && channelsInfo?.publicBaseUrl
      ? `${channelsInfo.publicBaseUrl}/api/messaging/webhooks/telegram?channelId=${encodeURIComponent(telegramChannel.id)}`
      : null;

  function clearFeedback() {
    setLocalError("");
    setLocalNotice("");
    onError("");
  }

  async function handleConnect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearFeedback();
    const token = botToken.trim();
    if (!token) {
      setLocalError(t("channels.error.enterToken"));
      return;
    }
    setConnecting(true);
    try {
      const result = await messagingApi.connectTelegram(token);
      await onRefresh();
      setBotToken("");
      const message = t("channels.notice.connected", {
        name: result.channel.displayName,
      });
      setLocalNotice(message);
      onNotice(message);
    } catch (error: unknown) {
      const message = translateError(error, "channels.error.connect", t);
      setLocalError(message);
      onError(message);
    } finally {
      setConnecting(false);
    }
  }

  async function handleDisconnect() {
    clearFeedback();
    setDisconnecting(true);
    try {
      await messagingApi.disconnectProvider("telegram");
      await onRefresh();
      const message = t("channels.notice.disconnected");
      setLocalNotice(message);
      onNotice(message);
    } catch (error: unknown) {
      const message = translateError(error, "channels.error.disconnect", t);
      setLocalError(message);
      onError(message);
    } finally {
      setDisconnecting(false);
    }
  }

  async function handleRefreshBusiness() {
    clearFeedback();
    setRefreshingBusiness(true);
    try {
      const result = await messagingApi.refreshBusinessConnections("telegram");
      await onRefresh();
      if (result.failures.length > 0) {
        const message = t(
          result.failures.length === 1
            ? "channels.error.refreshProblems.one"
            : "channels.error.refreshProblems.other",
          {
            count: result.failures.length,
            error: result.failures[0].error,
          }
        );
        setLocalError(message);
        onError(message);
        return;
      }
      if (result.connections.length === 0) {
        const message = t("channels.notice.noBusiness");
        setLocalNotice(message);
        onNotice(message);
        return;
      }
      const message = t(
        result.connections.length === 1
          ? "channels.notice.refreshed.one"
          : "channels.notice.refreshed.other",
        { count: result.connections.length }
      );
      setLocalNotice(message);
      onNotice(message);
    } catch (error: unknown) {
      const message = translateError(error, "channels.error.refreshBusiness", t);
      setLocalError(message);
      onError(message);
    } finally {
      setRefreshingBusiness(false);
    }
  }

  function renderUnavailableProvider(provider: MessagingProvider) {
    const capability = channelsInfo?.capabilities?.[provider];
    const connected = capability?.connectedChannel?.status === "connected";
    return (
      <div key={provider} className="rounded-lg border p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-white">
              <ProviderIcon provider={provider} size={19} />
            </div>
            <div>
              <p className="font-medium text-slate-800">{PROVIDER_LABELS[provider]}</p>
              <p className="text-xs text-slate-500">{t("channels.integration")}</p>
            </div>
          </div>
          <StatusBadge status={connected ? "Connected" : "Disconnected"} />
        </div>
        <p className="text-sm text-slate-600">
          {capability?.note || t("channels.providerNote")}
        </p>
        {capability?.missing && capability.missing.length > 0 && (
          <p className="break-words rounded-lg bg-gray-50 p-2 font-mono text-[11px] text-slate-500">
            {t("channels.missingEnv", { missing: capability.missing.join(", ") })}
          </p>
        )}
        <button
          type="button"
          disabled
          title={t("channels.setupTitle")}
          className="cursor-not-allowed rounded-lg border px-3 py-1.5 text-xs font-medium text-slate-400"
        >
          {t("channels.setupRequired")}
        </button>
      </div>
    );
  }

  const overallStatus = primaryBusiness
    ? "Connected"
    : telegramChannel
    ? "Pending"
    : "Disconnected";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800">{t("channels.title")}</h3>
            <p className="text-xs text-slate-500">{t("channels.subtitle")}</p>
          </div>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label={t("channels.close")}
            onClick={onClose}
          />
        </div>

        <div className="space-y-4">
          {!isMessagingApiConfigured && (
            <AlertBanner type="error" message={t("channels.apiNotConfigured")} />
          )}
          {refreshError && <AlertBanner type="error" message={refreshError} />}
          {localNotice && <AlertBanner type="success" message={localNotice} onDismiss={() => setLocalNotice("")} />}
          {localError && <AlertBanner type="error" message={localError} onDismiss={() => setLocalError("")} />}
          {loading && !channelsInfo && (
            <div className="flex items-center gap-2 rounded-lg border p-4 text-sm text-slate-500">
              <Loader2 size={16} className="animate-spin" />
              {t("channels.loading")}
            </div>
          )}

          <div className="rounded-lg border p-4 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500 text-white">
                  <ProviderIcon provider="telegram" size={19} />
                </div>
                <div>
                  <p className="font-medium text-slate-800">{PROVIDER_LABELS.telegram}</p>
                  <p className="text-xs text-slate-500">
                    {telegramChannel
                      ? `${telegramChannel.displayName}${
                          telegramChannel.username ? ` (@${telegramChannel.username})` : ""
                        } · ${t("channels.botId", {
                          id: telegramChannel.externalAccountId,
                        })}`
                      : telegram?.note || t("channels.botDescription")}
                  </p>
                </div>
              </div>
              <StatusBadge status={overallStatus} />
            </div>

            {telegramChannel && (
              <div className="space-y-3 rounded-lg bg-gray-50 p-3 text-xs">
                <div className="space-y-1.5">
                  <ChecklistRow
                    label={t("channels.tokenValidated")}
                    ok={Boolean(telegramChannel.botTokenValidatedAt)}
                    detail={
                      telegramChannel.botTokenValidatedAt
                        ? formatWhen(telegramChannel.botTokenValidatedAt, locale)
                        : t("channels.notValidated")
                    }
                  />
                  <ChecklistRow
                    label={t("channels.webhookConfigured")}
                    ok={Boolean(telegramChannel.webhookConfiguredAt)}
                    detail={
                      telegramChannel.webhookConfiguredAt
                        ? formatWhen(telegramChannel.webhookConfiguredAt, locale)
                        : t("channels.notConfigured")
                    }
                  />
                  <ChecklistRow
                    label={t("channels.businessAccount")}
                    ok={Boolean(primaryBusiness)}
                    detail={
                      primaryBusiness
                        ? `${primaryBusiness.user?.name || t("channels.connectedAccount")}${
                            primaryBusiness.user?.username ? ` (@${primaryBusiness.user.username})` : ""
                          }`
                        : t("channels.notConnectedYet")
                    }
                  />
                </div>

                {webhookUrl && (
                  <div>
                    <p className="font-medium text-slate-700">{t("channels.webhookEndpoint")}</p>
                    <p className="break-all font-mono text-[11px] text-slate-500">{webhookUrl}</p>
                  </div>
                )}

                {businessConnections.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-medium text-slate-700">{t("channels.businessConnections")}</p>
                    {businessConnections.map((connection) => (
                      <div key={connection.id} className="rounded-lg border bg-white p-2.5 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-700">
                              {connection.user?.name || t("channels.telegramBusinessAccount")}
                              {connection.user?.username ? (
                                <span className="font-normal text-slate-400"> @{connection.user.username}</span>
                              ) : null}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {connection.isEnabled ? t("common.enabled") : t("common.disabled")}
                              {connection.connectedAt
                                ? t("channels.since", {
                                    date: formatWhen(connection.connectedAt, locale),
                                  })
                                : ""}
                              {!connection.isEnabled && connection.disabledAt
                                ? t("channels.disabledAt", {
                                    date: formatWhen(connection.disabledAt, locale),
                                  })
                                : ""}
                            </p>
                          </div>
                          <StatusBadge status={connection.isEnabled ? "Connected" : "Disabled"} />
                        </div>
                        <div className="space-y-1">
                          {PERMISSION_LABELS.map((permission) => {
                            const granted = Boolean(connection.rights?.[permission.key]);
                            return (
                              <div
                                key={permission.key}
                                className="flex items-center justify-between gap-2 text-[11px]"
                              >
                                <span className="text-slate-500">{t(permission.labelKey)}</span>
                                <span className={granted ? "text-green-600" : "text-slate-400"}>
                                  {granted ? t("channels.granted") : t("channels.notGranted")}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {!primaryBusiness && (
                  <div className="space-y-1.5 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-800">
                    <p className="flex items-center gap-1.5 font-medium">
                      <ShieldAlert size={13} />
                      {t("channels.businessNotConnectedTitle")}
                    </p>
                    <ol className="list-decimal space-y-0.5 pl-4">
                      <li>{t("channels.step1")}</li>
                      <li>
                        {telegramChannel?.username
                          ? t("channels.step2WithBot", {
                              username: telegramChannel.username,
                            })
                          : t("channels.step2")}
                      </li>
                      <li>{t("channels.step3")}</li>
                    </ol>
                    <p>{t("channels.businessDeliverNote")}</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleRefreshBusiness()}
                    disabled={refreshingBusiness}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <RefreshCw size={13} className={refreshingBusiness ? "animate-spin" : ""} />
                    {refreshingBusiness ? t("channels.refreshing") : t("channels.refreshBusiness")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDisconnect()}
                    disabled={disconnecting}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {disconnecting ? t("channels.disconnecting") : t("channels.disconnectTelegram")}
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleConnect} className="space-y-2">
              <Input
                id="telegram-bot-token"
                label={
                  telegramChannel ? t("channels.tokenLabelReconnect") : t("channels.tokenLabel")
                }
                type="password"
                value={botToken}
                onChange={(event) => setBotToken(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder="123456789:AA..."
              />
              <p className="text-xs text-slate-500">{t("channels.tokenHelp")}</p>
              <button
                type="submit"
                disabled={connecting || !isMessagingApiConfigured}
                className="flex items-center gap-2 rounded-lg bg-[var(--color-action-primary-default)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-action-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {connecting ? <Loader2 size={16} className="animate-spin" /> : <Plug size={16} />}
                {connecting
                  ? t("channels.validating")
                  : telegramChannel
                  ? t("channels.reconnectTelegram")
                  : t("channels.connectTelegram")}
              </button>
            </form>

            <div className="rounded-lg border border-slate-200 bg-gray-50 p-3 text-xs text-slate-600">
              <p className="font-medium text-slate-700">{t("channels.howBusinessTitle")}</p>
              <p className="mt-1">{t("channels.howBusinessBody")}</p>
            </div>
          </div>

          {renderUnavailableProvider("messenger")}
          {renderUnavailableProvider("tiktok")}

          <div className="rounded-lg border p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-slate-800">{t("channels.aiAssistant")}</p>
                <p className="text-sm text-slate-600">
                  {channelsInfo?.ai?.configured
                    ? t("channels.aiConfigured", {
                        provider: channelsInfo.ai.provider,
                        model: channelsInfo.ai.model ?? "",
                      })
                    : t("channels.aiNotConfigured")}
                </p>
              </div>
              <StatusBadge status={channelsInfo?.ai?.configured ? "Active" : "Disabled"} />
            </div>
            <p className="mt-2 text-xs text-slate-500">{t("channels.aiNote")}</p>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm">
            {t("common.close")}
          </button>
        </div>
      </div>
    </div>
  );
}
