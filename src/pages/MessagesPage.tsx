import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Inbox,
  MessageSquare,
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
import { ConversationList } from "../components/messaging/ConversationList";
import { ChatPanel } from "../components/messaging/ChatPanel";
import { CustomerInfoPanel } from "../components/messaging/CustomerInfoPanel";
import { ChannelSettingsModal } from "../components/messaging/ChannelSettingsModal";
import { QuickRepliesModal } from "../components/messaging/QuickRepliesModal";
import { AutomationSettingsModal } from "../components/messaging/AutomationSettingsModal";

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
  const [infoModalOpen, setInfoModalOpen] = useState(false);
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
      setChannelsError(
        "Messaging API is not configured. Set VITE_MESSAGING_API_URL to your Vercel deployment URL."
      );
      return;
    }
    setChannelsLoading(true);
    setChannelsError(null);
    try {
      const info = await messagingApi.getChannels();
      setChannelsInfo(info);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not load channel status.";
      setChannelsError(message);
      handleApiAuthError(error, onAuthError);
    } finally {
      setChannelsLoading(false);
    }
  }, [onAuthError]);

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
          onError(`Could not load conversations: ${error.message}`);
        }
      ),
      subscribeContacts(
        (rows) => setContacts(rows),
        (error) => onError(`Could not load contacts: ${error.message}`)
      ),
      subscribeChannels(
        (rows) => setChannels(rows),
        (error) => onError(`Could not load channels: ${error.message}`)
      ),
      subscribeQuickReplies(
        (rows) => setQuickReplies(rows),
        (error) => onError(`Could not load quick replies: ${error.message}`)
      ),
      subscribeFaqs(
        (rows) => setFaqs(rows),
        (error) => onError(`Could not load FAQs: ${error.message}`)
      ),
      subscribeMessagingSettings(
        (value) => setSettings(value),
        (error) => onError(`Could not load messaging settings: ${error.message}`)
      ),
    ];
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [onError]);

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
      (error) => onError(`Could not load messages: ${error.message}`)
    );
  }, [selectedId, onError]);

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
      onError(error instanceof Error ? error.message : "Could not mark the conversation as read.");
    });
  }, [selectedConversation, onError]);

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
          setLinkedError(error instanceof Error ? error.message : "Could not load the linked customer.");
        }
      })
      .finally(() => {
        if (!cancelled) setLinkedLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedContact?.linkedCustomerId]);

  function selectConversation(conversationId: string) {
    setSelectedId(conversationId);
    setMobileChatOpen(true);
    setInfoModalOpen(false);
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
      onNotice(next === "resolved" ? "Conversation marked as resolved." : "Conversation reopened.");
    } catch (error: unknown) {
      onError(error instanceof Error ? error.message : "Could not update the conversation status.");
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
        ? "This channel is not connected. Reconnect it in Channels before replying."
        : selectedBusinessConnection?.isEnabled === false
        ? "This Telegram Business connection is disabled. Reconnect the bot in Telegram Business settings."
        : businessConnectionBlocked
        ? 'The bot is missing the "Reply to messages" business permission.'
        : "Telegram's 24-hour business reply window has expired. Wait for the customer to send a new message."
      : null
    : null;

  if (loadingConversations) {
    return <LoadingCard label="Messages" />;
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
      onClose={infoModalOpen ? () => setInfoModalOpen(false) : undefined}
    />
  ) : null;

  return (
    <div className="space-y-4">
      {!isMessagingApiConfigured && (
        <AlertBanner
          type="error"
          message="Messaging API is not configured. Set VITE_MESSAGING_API_URL to your Vercel deployment URL so replies, channel connections and AI features can work. Existing conversations can still be viewed."
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-sm">
            <Inbox size={15} className="text-blue-600" />
            {conversations.length} conversation{conversations.length === 1 ? "" : "s"}
          </span>
          {totalUnread > 0 && (
            <span className="flex items-center gap-1.5 rounded-full bg-blue-600 px-3 py-1.5 text-xs font-medium text-white">
              {totalUnread} unread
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
            Channels
          </button>
          <button
            onClick={() => setQuickRepliesOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-gray-50"
          >
            <Zap size={14} />
            Quick Replies
          </button>
          <button
            onClick={() => setAutomationOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-gray-50"
          >
            <Settings2 size={14} />
            AI &amp; Automation
          </button>
          <button
            onClick={() => void refreshChannelsInfo()}
            title="Refresh channel status"
            aria-label="Refresh channel status"
            className="rounded-lg border bg-white p-2 text-slate-600 hover:bg-gray-50"
          >
            <RefreshCw size={14} className={channelsLoading ? "animate-spin" : ""} />
          </button>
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
              onBack={() => setMobileChatOpen(false)}
              onInfo={() => setInfoModalOpen(true)}
              onToggleResolved={() => void handleToggleResolved()}
              onSend={handleSend}
              onError={onError}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 bg-gray-50 p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <MessagesSquare size={26} />
              </div>
              <h3 className="font-semibold text-slate-800">Select a conversation</h3>
              <p className="max-w-sm text-sm text-slate-500">
                Choose a conversation from the list to read customer messages and reply. Connect
                Telegram in Channels to start receiving customer chats.
              </p>
            </div>
          )}
        </div>

        {/* Right: customer info (desktop) */}
        <div className="hidden min-h-0 w-80 shrink-0 border-l xl:block">
          {infoPanel || (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm text-slate-400">
              <MessageSquare size={26} />
              <p>Customer details appear here when a conversation is selected.</p>
            </div>
          )}
        </div>
      </div>

      {/* Customer info modal for mobile/tablet */}
      {infoModalOpen && selectedConversation && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 xl:hidden"
          onClick={() => setInfoModalOpen(false)}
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
        AI drafts require operator approval. Automated replies stay off until enabled in AI &amp;
        Automation.
      </div>
    </div>
  );
}
