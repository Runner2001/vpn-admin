import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Inbox,
  MessagesSquare,
  Plug,
  RefreshCw,
  Settings2,
  Sparkles,
  Zap,
} from "lucide-react";
import type {
  ChannelsResponse,
  Faq,
  LinkedCustomerDetail,
  MessageContact,
  MessageConversation,
  MessageRecord,
  MessagingSettings,
  QuickReply,
  SendMessagePayload,
} from "../types/messaging";
import {
  DEFAULT_MESSAGING_SETTINGS,
  isMessagingApiConfigured,
  linkContactToCustomer,
  markConversationRead,
  messagingApi,
  MessagingApiError,
  subscribeChannels,
  subscribeContacts,
  subscribeConversations,
  subscribeFaqs,
  subscribeMessages,
  subscribeMessagingSettings,
  subscribeQuickReplies,
  updateConversationMetadata,
  getLinkedCustomerDetail,
} from "../services/messaging";
import { LoadingCard } from "../components/ui/LoadingCard";
import { AlertBanner } from "../components/ui/AlertBanner";
import { IconButton } from "../components/ui/IconButton";
import { ConversationList } from "../components/messaging/ConversationList";
import { ChatPanel } from "../components/messaging/ChatPanel";
import { CustomerInfoPanel } from "../components/messaging/CustomerInfoPanel";
import { ChannelSettingsModal } from "../components/messaging/ChannelSettingsModal";
import { QuickRepliesModal } from "../components/messaging/QuickRepliesModal";
import { AutomationSettingsModal } from "../components/messaging/AutomationSettingsModal";
import { useTranslation } from "../i18n/useTranslation";
import { translateErrorMessage, translateError } from "../i18n/errorMessages";

interface MessagesPageProps {
  search: string;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
  onAuthError: () => void;
}

function handleApiAuthError(error: unknown, onAuthError: () => void) {
  if (error instanceof MessagingApiError && error.status === 401) {
    onAuthError();
  }
}

export default function MessagesPage({ search, onNotice, onError, onAuthError }: MessagesPageProps) {
  const { t, tPlural } = useTranslation();
  const [conversations, setConversations] = useState<MessageConversation[]>([]);
  const [contacts, setContacts] = useState<MessageContact[]>([]);
  const [channels, setChannels] = useState<ChannelsResponse["channels"]>([]);
  const [quickReplies, setQuickReplies] = useState<QuickReply[]>([]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [settings, setSettings] = useState<MessagingSettings>(DEFAULT_MESSAGING_SETTINGS);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [channelsInfo, setChannelsInfo] = useState<ChannelsResponse | null>(null);
  const [channelsLoading, setChannelsLoading] = useState(false);
  const [channelsError, setChannelsError] = useState<string | null>(null);
  const [loadingConversations, setLoadingConversations] = useState(true);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  // Customer details stay hidden until the operator opens them from the chat header.
  const [infoOpen, setInfoOpen] = useState(false);
  const [channelsModalOpen, setChannelsModalOpen] = useState(false);
  const [quickRepliesOpen, setQuickRepliesOpen] = useState(false);
  const [automationOpen, setAutomationOpen] = useState(false);

  const [linkedDetail, setLinkedDetail] = useState<LinkedCustomerDetail | null>(null);
  const [linkedLoading, setLinkedLoading] = useState(false);
  const [linkedError, setLinkedError] = useState("");
  // Re-evaluates Telegram's 24-hour business reply window while a chat is open.
  const [nowTick, setNowTick] = useState(() => Date.now());

  const markedReadRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const contactMap = useMemo(() => {
    const map = new Map<string, MessageContact>();
    for (const contact of contacts) map.set(contact.id, contact);
    return map;
  }, [contacts]);

  const selectedConversation = useMemo(
    () => conversations.find((item) => item.id === selectedId) || null,
    [conversations, selectedId]
  );
  const selectedContact = selectedConversation
    ? contactMap.get(selectedConversation.contactId)
    : undefined;

  const totalUnread = useMemo(
    () => conversations.reduce((sum, item) => sum + Number(item.unreadCount || 0), 0),
    [conversations]
  );

  const refreshChannelsInfo = useCallback(async () => {
    if (!isMessagingApiConfigured) {
      setChannelsInfo(null);
      setChannelsError(t("messages.error.apiMissing"));
      return;
    }
    setChannelsLoading(true);
    setChannelsError(null);
    try {
      const info = await messagingApi.getChannels();
      setChannelsInfo(info);
    } catch (error: unknown) {
      const message = translateError(error, "messages.error.channelStatus", t);
      setChannelsError(message);
      handleApiAuthError(error, onAuthError);
    } finally {
      setChannelsLoading(false);
    }
  }, [onAuthError, t]);

  // Firestore realtime listeners.
  useEffect(() => {
    const unsubscribers = [
      subscribeConversations(
        (rows) => {
          setConversations(rows);
          setLoadingConversations(false);
        },
        (error) => {
          setLoadingConversations(false);
          onError(
            t("messages.error.conversations", {
              detail: translateErrorMessage(error.message, t),
            })
          );
        }
      ),
      subscribeContacts(
        (rows) => setContacts(rows),
        (error) =>
          onError(
            t("messages.error.contacts", {
              detail: translateErrorMessage(error.message, t),
            })
          )
      ),
      subscribeChannels(
        (rows) => setChannels(rows),
        (error) =>
          onError(
            t("messages.error.channels", {
              detail: translateErrorMessage(error.message, t),
            })
          )
      ),
      subscribeQuickReplies(
        (rows) => setQuickReplies(rows),
        (error) =>
          onError(
            t("messages.error.quickReplies", {
              detail: translateErrorMessage(error.message, t),
            })
          )
      ),
      subscribeFaqs(
        (rows) => setFaqs(rows),
        (error) =>
          onError(
            t("messages.error.faqs", {
              detail: translateErrorMessage(error.message, t),
            })
          )
      ),
      subscribeMessagingSettings(
        (value) => setSettings(value),
        (error) =>
          onError(
            t("messages.error.settings", {
              detail: translateErrorMessage(error.message, t),
            })
          )
      ),
    ];
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [onError, t]);

  // Channel status and AI configuration come from the authenticated Vercel API.
  useEffect(() => {
    void refreshChannelsInfo();
  }, [refreshChannelsInfo]);

  // Subscribe to messages of the selected conversation.
  useEffect(() => {
    setMessages([]);
    if (!selectedId) return;
    return subscribeMessages(
      selectedId,
      (rows) => setMessages(rows),
      (error) =>
        onError(
          t("messages.error.messages", {
            detail: translateErrorMessage(error.message, t),
          })
        )
    );
  }, [selectedId, onError, t]);

  // Mark a conversation read once when it is opened with unread messages.
  useEffect(() => {
    if (!selectedConversation) return;
    if (Number(selectedConversation.unreadCount || 0) <= 0) {
      markedReadRef.current.add(selectedConversation.id);
      return;
    }
    if (markedReadRef.current.has(selectedConversation.id)) return;
    markedReadRef.current.add(selectedConversation.id);
    void markConversationRead(selectedConversation.id).catch((error: unknown) => {
      markedReadRef.current.delete(selectedConversation.id);
      onError(translateError(error, "messages.error.markRead", t));
    });
  }, [selectedConversation, onError, t]);

  // Load linked VPN customer details (safe fields only; never access keys).
  useEffect(() => {
    const linkedId = selectedContact?.linkedCustomerId;
    setLinkedDetail(null);
    setLinkedError("");
    if (linkedId == null) {
      setLinkedLoading(false);
      return;
    }
    let cancelled = false;
    setLinkedLoading(true);
    void getLinkedCustomerDetail(linkedId)
      .then((detail) => {
        if (!cancelled) setLinkedDetail(detail);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLinkedError(translateError(error, "messages.error.linkedCustomer", t));
        }
      })
      .finally(() => {
        if (!cancelled) setLinkedLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedContact?.linkedCustomerId, t]);

  function selectConversation(conversationId: string) {
    setSelectedId(conversationId);
    setMobileChatOpen(true);
    setInfoOpen(false);
    onError("");
    onNotice("");
  }

  async function handleSend(payload: SendMessagePayload) {
    if (!selectedConversation) return;
    try {
      await messagingApi.sendMessage(selectedConversation.id, payload);
    } catch (error: unknown) {
      handleApiAuthError(error, onAuthError);
      throw error;
    }
  }

  async function handleUpdateMetadata(patch: {
    status?: string;
    category?: string;
    notes?: string;
  }) {
    if (!selectedConversation) return;
    await updateConversationMetadata(selectedConversation.id, patch);
  }

  async function handleToggleResolved() {
    if (!selectedConversation) return;
    const next = String(selectedConversation.status) === "resolved" ? "open" : "resolved";
    try {
      await updateConversationMetadata(selectedConversation.id, { status: next });
      onNotice(next === "resolved" ? t("messages.notice.resolved") : t("messages.notice.reopened"));
    } catch (error: unknown) {
      onError(translateError(error, "messages.error.statusUpdate", t));
    }
  }

  async function handleLinkCustomer(customerId: number | null) {
    if (!selectedContact) return;
    await linkContactToCustomer(selectedContact.id, customerId);
  }

  const activeChannel = selectedConversation
    ? channels.find(
        (channel) =>
          channel.id === selectedConversation.channelId && channel.status === "connected"
      ) ||
      channelsInfo?.channels?.find(
        (channel) =>
          channel.id === selectedConversation.channelId && channel.status === "connected"
      )
    : null;
  const selectedBusinessConnection =
    selectedConversation?.businessConnectionId && channelsInfo?.businessConnections
      ? channelsInfo.businessConnections.find(
          (connection) =>
            connection.businessConnectionId === selectedConversation.businessConnectionId &&
            connection.channelId === selectedConversation.channelId
        ) || null
      : null;
  const isBusinessConversation = Boolean(
    selectedConversation?.businessConnectionId ||
      selectedConversation?.conversationKind === "business"
  );
  const businessReplyDeadline = selectedConversation?.businessReplyEligibleUntil
    ? Date.parse(selectedConversation.businessReplyEligibleUntil)
    : Number.NaN;
  const businessReplyExpired =
    isBusinessConversation && !Number.isNaN(businessReplyDeadline) && businessReplyDeadline <= nowTick;
  const businessConnectionBlocked = Boolean(
    isBusinessConversation &&
      selectedBusinessConnection &&
      (selectedBusinessConnection.isEnabled === false ||
        selectedBusinessConnection.rights?.can_reply !== true)
  );
  const canSend = Boolean(activeChannel) && !businessReplyExpired && !businessConnectionBlocked;
  const sendDisabledReason = selectedConversation
    ? !canSend
      ? !activeChannel
        ? t("messages.sendDisabled.channel")
        : selectedBusinessConnection?.isEnabled === false
        ? t("messages.sendDisabled.businessDisabled")
        : businessConnectionBlocked
        ? t("messages.sendDisabled.businessPermission")
        : t("messages.sendDisabled.businessWindow")
      : null
    : null;

  if (loadingConversations) {
    return <LoadingCard label={t("messages.loading")} />;
  }

  const infoPanel = selectedConversation ? (
    <CustomerInfoPanel
      conversation={selectedConversation}
      contact={selectedContact}
      linkedDetail={linkedDetail}
      linkedLoading={linkedLoading}
      onUpdateMetadata={handleUpdateMetadata}
      onLinkCustomer={handleLinkCustomer}
      onNotice={onNotice}
      onError={(message) => {
        if (linkedError) setLinkedError("");
        onError(message);
      }}
      onClose={() => setInfoOpen(false)}
    />
  ) : null;

  return (
    <div className="space-y-4">
      {!isMessagingApiConfigured && (
        <AlertBanner type="error" message={t("messages.apiNotConfiguredBanner")} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-sm">
            <Inbox size={15} className="text-[var(--color-text-link)]" />
            {tPlural(
              "messages.conversationCount.one",
              "messages.conversationCount.other",
              conversations.length,
              { count: conversations.length }
            )}
          </span>
          {totalUnread > 0 && (
            <span className="flex items-center gap-1.5 rounded-full bg-[var(--color-action-primary-default)] px-3 py-1.5 text-xs font-medium text-white">
              {t("messages.unreadCount", { count: totalUnread })}
            </span>
          )}
          {channels
            .filter((channel) => channel.status === "connected")
            .map((channel) => (
              <span
                key={channel.id}
                className="flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                {channel.displayName || channel.provider}
              </span>
            ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setChannelsModalOpen(true);
              void refreshChannelsInfo();
            }}
            className="flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-gray-50"
          >
            <Plug size={14} />
            {t("messages.channels")}
          </button>
          <button
            onClick={() => setQuickRepliesOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-gray-50"
          >
            <Zap size={14} />
            {t("messages.quickReplies")}
          </button>
          <button
            onClick={() => setAutomationOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-gray-50"
          >
            <Settings2 size={14} />
            {t("messages.aiAutomation")}
          </button>
          <IconButton
            variant="secondary"
            size="sm"
            icon={<RefreshCw className={channelsLoading ? "animate-spin" : ""} />}
            onClick={() => void refreshChannelsInfo()}
            title={t("messages.refreshChannels")}
            aria-label={t("messages.refreshChannels")}
          />
        </div>
      </div>

      <div className="flex h-[calc(100vh-230px)] min-h-[520px] overflow-hidden rounded-xl border bg-white shadow-sm">
        {/* Left: conversation list */}
        <div
          className={`min-h-0 w-full shrink-0 border-r lg:w-80 xl:w-96 ${
            mobileChatOpen && selectedConversation ? "hidden lg:block" : "block"
          }`}
        >
          <ConversationList
            conversations={conversations}
            contacts={contactMap}
            selectedId={selectedId}
            onSelect={selectConversation}
            globalSearch={search}
          />
        </div>

        {/* Middle: chat */}
        <div
          className={`min-h-0 min-w-0 flex-1 ${
            mobileChatOpen && selectedConversation ? "block" : "hidden lg:block"
          }`}
        >
          {selectedConversation ? (
            <ChatPanel
              conversation={selectedConversation}
              contact={selectedContact}
              messages={messages}
              quickReplies={quickReplies}
              aiStatus={channelsInfo?.ai ?? null}
              apiConfigured={isMessagingApiConfigured}
              canSend={canSend}
              sendDisabledReason={sendDisabledReason}
              businessConnection={selectedBusinessConnection}
              businessReplyExpired={businessReplyExpired}
              infoOpen={infoOpen}
              onBack={() => setMobileChatOpen(false)}
              onInfo={() => setInfoOpen((open) => !open)}
              onToggleResolved={() => void handleToggleResolved()}
              onSend={handleSend}
              onError={onError}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 bg-gray-50 p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-action-primary-subtle)] text-[var(--color-text-link)]">
                <MessagesSquare size={26} />
              </div>
              <h3 className="font-semibold text-slate-800">{t("messages.selectConversation")}</h3>
              <p className="max-w-sm text-sm text-slate-500">
                {t("messages.selectConversationDesc")}
              </p>
            </div>
          )}
        </div>

        {/* Right: customer info (desktop, hidden until opened) */}
        {infoOpen && infoPanel && (
          <div className="hidden min-h-0 w-80 shrink-0 border-l xl:block">{infoPanel}</div>
        )}
      </div>

      {/* Customer info drawer for mobile/tablet */}
      {infoOpen && selectedConversation && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 xl:hidden"
          onClick={() => setInfoOpen(false)}
        >
          <div
            className="h-full w-full max-w-sm bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            {infoPanel}
          </div>
        </div>
      )}

      {channelsModalOpen && (
        <ChannelSettingsModal
          channelsInfo={channelsInfo}
          loading={channelsLoading}
          refreshError={channelsError}
          onRefresh={refreshChannelsInfo}
          onClose={() => setChannelsModalOpen(false)}
          onNotice={onNotice}
          onError={onError}
        />
      )}

      {quickRepliesOpen && (
        <QuickRepliesModal
          quickReplies={quickReplies}
          onClose={() => setQuickRepliesOpen(false)}
          onNotice={onNotice}
          onError={onError}
        />
      )}

      {automationOpen && (
        <AutomationSettingsModal
          settings={settings}
          faqs={faqs}
          aiStatus={channelsInfo?.ai ?? null}
          onClose={() => setAutomationOpen(false)}
          onNotice={onNotice}
          onError={onError}
        />
      )}

      {linkedError && (
        <div className="text-xs text-red-600">{linkedError}</div>
      )}
      {channelsError && !channelsModalOpen && (
        <div className="text-xs text-red-600">{channelsError}</div>
      )}
      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <Sparkles size={12} />
        {t("messages.aiDraftsNote")}
      </div>
    </div>
  );
}
