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
import { ProviderIcon } from "./ProviderIcon";

interface ChannelSettingsModalProps {
  channelsInfo: ChannelsResponse | null;
  loading: boolean;
  refreshError: string | null;
  onRefresh: () => Promise<void>;
  onClose: () => void;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
}

const PERMISSION_LABELS: Array<{ key: string; label: string }> = [
  { key: "can_reply", label: "Reply to messages (required)" },
  { key: "can_read_messages", label: "Read messages" },
  { key: "can_delete_sent_messages", label: "Delete messages sent by the bot" },
  { key: "can_delete_all_messages", label: "Delete all messages in managed chats" },
];

function formatWhen(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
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
      setLocalError("Enter the Telegram bot token from BotFather.");
      return;
    }
    setConnecting(true);
    try {
      const result = await messagingApi.connectTelegram(token);
      await onRefresh();
      setBotToken("");
      const message = `Telegram bot "${result.channel.displayName}" validated and webhook configured. Next, add this bot in Telegram Business settings to receive your personal account messages.`;
      setLocalNotice(message);
      onNotice(message);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not connect the Telegram bot.";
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
      const message = "Telegram bot disconnected. Stored credentials were deleted and business connections disabled.";
      setLocalNotice(message);
      onNotice(message);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not disconnect the Telegram bot.";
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
        const message = `Business status refreshed with ${result.failures.length} problem(s): ${result.failures[0].error}`;
        setLocalError(message);
        onError(message);
        return;
      }
      if (result.connections.length === 0) {
        const message =
          "No Telegram Business connection is stored yet. Add the bot in Telegram Business settings, then send a message to your account or refresh again after Telegram delivers the connection update.";
        setLocalNotice(message);
        onNotice(message);
        return;
      }
      const message = `Telegram Business status refreshed (${result.connections.length} connection${result.connections.length === 1 ? "" : "s"}).`;
      setLocalNotice(message);
      onNotice(message);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not refresh the Telegram Business connection.";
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
              <p className="text-xs text-slate-500">Official platform API integration</p>
            </div>
          </div>
          <StatusBadge status={connected ? "Connected" : "Disconnected"} />
        </div>
        <p className="text-sm text-slate-600">
          {capability?.note ||
            "This provider is not enabled in this deployment. It will not be shown as connected until official credentials and approval are configured."}
        </p>
        {capability?.missing && capability.missing.length > 0 && (
          <p className="break-words rounded-lg bg-gray-50 p-2 font-mono text-[11px] text-slate-500">
            Missing Vercel env: {capability.missing.join(", ")}
          </p>
        )}
        <button
          type="button"
          disabled
          title="Live authorization is not enabled for this provider yet."
          className="cursor-not-allowed rounded-lg border px-3 py-1.5 text-xs font-medium text-slate-400"
        >
          Setup required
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
            <h3 className="text-lg font-bold text-slate-800">Messaging Channels</h3>
            <p className="text-xs text-slate-500">
              Platform credentials are verified and stored encrypted by the Vercel API.
            </p>
          </div>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label="Close channels"
            onClick={onClose}
          />
        </div>

        <div className="space-y-4">
          {!isMessagingApiConfigured && (
            <AlertBanner
              type="error"
              message="Messaging API is not configured. Set VITE_MESSAGING_API_URL to your Vercel deployment URL, then rebuild and redeploy the frontend."
            />
          )}
          {refreshError && <AlertBanner type="error" message={refreshError} />}
          {localNotice && <AlertBanner type="success" message={localNotice} onDismiss={() => setLocalNotice("")} />}
          {localError && <AlertBanner type="error" message={localError} onDismiss={() => setLocalError("")} />}
          {loading && !channelsInfo && (
            <div className="flex items-center gap-2 rounded-lg border p-4 text-sm text-slate-500">
              <Loader2 size={16} className="animate-spin" />
              Loading channel status...
            </div>
          )}

          <div className="rounded-lg border p-4 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500 text-white">
                  <ProviderIcon provider="telegram" size={19} />
                </div>
                <div>
                  <p className="font-medium text-slate-800">Telegram</p>
                  <p className="text-xs text-slate-500">
                    {telegramChannel
                      ? `${telegramChannel.displayName}${telegramChannel.username ? ` (@${telegramChannel.username})` : ""} · Bot ID ${telegramChannel.externalAccountId}`
                      : telegram?.note || "Connect an existing BotFather bot token."}
                  </p>
                </div>
              </div>
              <StatusBadge status={overallStatus} />
            </div>

            {telegramChannel && (
              <div className="space-y-3 rounded-lg bg-gray-50 p-3 text-xs">
                <div className="space-y-1.5">
                  <ChecklistRow
                    label="Bot token validated"
                    ok={Boolean(telegramChannel.botTokenValidatedAt)}
                    detail={
                      telegramChannel.botTokenValidatedAt
                        ? formatWhen(telegramChannel.botTokenValidatedAt)
                        : "Not validated"
                    }
                  />
                  <ChecklistRow
                    label="Webhook configured"
                    ok={Boolean(telegramChannel.webhookConfiguredAt)}
                    detail={
                      telegramChannel.webhookConfiguredAt
                        ? formatWhen(telegramChannel.webhookConfiguredAt)
                        : "Not configured"
                    }
                  />
                  <ChecklistRow
                    label="Telegram Business account"
                    ok={Boolean(primaryBusiness)}
                    detail={
                      primaryBusiness
                        ? `${primaryBusiness.user?.name || "Connected account"}${
                            primaryBusiness.user?.username ? ` (@${primaryBusiness.user.username})` : ""
                          }`
                        : "Not connected yet"
                    }
                  />
                </div>

                {webhookUrl && (
                  <div>
                    <p className="font-medium text-slate-700">Telegram webhook endpoint</p>
                    <p className="break-all font-mono text-[11px] text-slate-500">{webhookUrl}</p>
                  </div>
                )}

                {businessConnections.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-medium text-slate-700">Business connections</p>
                    {businessConnections.map((connection) => (
                      <div key={connection.id} className="rounded-lg border bg-white p-2.5 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-700">
                              {connection.user?.name || "Telegram business account"}
                              {connection.user?.username ? (
                                <span className="font-normal text-slate-400"> @{connection.user.username}</span>
                              ) : null}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {connection.isEnabled ? "Enabled" : "Disabled"}
                              {connection.connectedAt ? ` · since ${formatWhen(connection.connectedAt)}` : ""}
                              {!connection.isEnabled && connection.disabledAt
                                ? ` · disabled ${formatWhen(connection.disabledAt)}`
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
                                <span className="text-slate-500">{permission.label}</span>
                                <span className={granted ? "text-green-600" : "text-slate-400"}>
                                  {granted ? "Granted" : "Not granted"}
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
                      Your personal Telegram account is not connected yet
                    </p>
                    <ol className="list-decimal space-y-0.5 pl-4">
                      <li>Open Telegram → Settings → Business → Chatbots.</li>
                      <li>
                        Add this bot{telegramChannel?.username ? ` (@${telegramChannel.username})` : ""} and grant
                        the “Reply to messages” permission.
                      </li>
                      <li>Return here and press “Refresh business status”.</li>
                    </ol>
                    <p>
                      Telegram delivers the connection event automatically. If it was created before this webhook
                      existed, it appears after the first incoming business message or a refresh.
                    </p>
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
                    {refreshingBusiness ? "Refreshing..." : "Refresh business status"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDisconnect()}
                    disabled={disconnecting}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {disconnecting ? "Disconnecting..." : "Disconnect Telegram"}
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleConnect} className="space-y-2">
              <label htmlFor="telegram-bot-token" className="block text-sm font-medium text-slate-700">
                {telegramChannel ? "Reconnect / replace bot token" : "Bot token from BotFather"}
              </label>
              <input
                id="telegram-bot-token"
                type="password"
                value={botToken}
                onChange={(event) => setBotToken(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder="123456789:AA..."
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
              />
              <p className="text-xs text-slate-500">
                The Vercel API validates the token with Telegram getMe and configures the webhook automatically.
                The token is sent over HTTPS to the Vercel API, stored encrypted at rest, and never stored in
                frontend code.
              </p>
              <button
                type="submit"
                disabled={connecting || !isMessagingApiConfigured}
                className="flex items-center gap-2 rounded-lg bg-[var(--color-action-primary-default)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-action-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {connecting ? <Loader2 size={16} className="animate-spin" /> : <Plug size={16} />}
                {connecting ? "Validating..." : telegramChannel ? "Reconnect Telegram" : "Connect Telegram"}
              </button>
            </form>

            <div className="rounded-lg border border-slate-200 bg-gray-50 p-3 text-xs text-slate-600">
              <p className="font-medium text-slate-700">How business replies work</p>
              <p className="mt-1">
                Business conversations reply through your connected Telegram account using
                <span className="font-mono"> business_connection_id</span>. Telegram only allows replies within 24
                hours of the customer’s last message and only when the bot has the “Reply to messages”
                permission. Ordinary bot chats keep working as before.
              </p>
            </div>
          </div>

          {renderUnavailableProvider("messenger")}
          {renderUnavailableProvider("tiktok")}

          <div className="rounded-lg border p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-slate-800">AI Assistant</p>
                <p className="text-sm text-slate-600">
                  {channelsInfo?.ai?.configured
                    ? `Configured: ${channelsInfo.ai.provider} · ${channelsInfo.ai.model}`
                    : "Not configured. Add AI_API_KEY (and optionally AI_MODEL, AI_BASE_URL) in Vercel Environment Variables."}
                </p>
              </div>
              <StatusBadge status={channelsInfo?.ai?.configured ? "Active" : "Disabled"} />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              AI suggestions and summaries are drafts only. Automatic sending stays disabled unless you enable
              a specific automation rule.
            </p>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
