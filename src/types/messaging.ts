/**
 * Shared TypeScript shapes for the social messaging inbox.
 * Shapes mirror the Firestore documents written by the Vercel messaging API.
 */

export type MessagingProvider = "telegram" | "messenger" | "tiktok";
export type ConversationStatus = "open" | "pending" | "resolved";
export type MessageDirection = "incoming" | "outgoing";

export interface MessageAttachment {
  type: string;
  fileId?: string | null;
  fileName?: string | null;
  mimeType?: string | null;
  fileSize?: number | null;
}

export interface MessageChannel {
  id: string;
  workspaceId?: string;
  provider: MessagingProvider;
  displayName: string;
  externalAccountId: string;
  username?: string | null;
  status: "connected" | "disconnected" | string;
  connectedAt?: string | null;
  /** Set when Telegram getMe accepted the bot token. */
  botTokenValidatedAt?: string | null;
  /** Set when setWebhook succeeded for this channel. */
  webhookConfiguredAt?: string | null;
  updatedAt?: string | null;
}

export interface BusinessConnectionRights {
  can_reply: boolean;
  can_read_messages: boolean;
  can_delete_sent_messages: boolean;
  can_delete_all_messages: boolean;
  can_edit_name: boolean;
  can_edit_bio: boolean;
  can_edit_profile_photo: boolean;
  can_edit_username: boolean;
  can_change_gift_settings: boolean;
  can_view_gifts_and_details: boolean;
  can_view_gifts: boolean;
  can_manage_stories: boolean;
  [key: string]: boolean;
}

export interface BusinessConnectionAccount {
  id: string | null;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  username?: string | null;
  isPremium?: boolean;
}

/**
 * Telegram Business Connection: the link between this bot and the operator's
 * own Telegram account. Kept separate from the bot channel because a validated
 * token does not mean the business account is connected.
 */
export interface BusinessConnection {
  id: string;
  workspaceId?: string;
  provider: MessagingProvider;
  channelId: string;
  businessConnectionId: string;
  isEnabled: boolean;
  user: BusinessConnectionAccount | null;
  userChatId?: string | null;
  rights: BusinessConnectionRights;
  connectedAt?: string | null;
  lastEventAt?: string | null;
  updatedAt?: string | null;
  disabledAt?: string | null;
  disabledReason?: string | null;
}

export interface ChannelCapability {
  provider: MessagingProvider;
  label: string;
  available: boolean;
  configured: boolean;
  missing: string[];
  note: string;
  connectedChannel?: MessageChannel | null;
}

export interface AiStatus {
  configured: boolean;
  model: string | null;
  provider: string;
}

export interface ChannelsResponse {
  workspaceId: string;
  channels: MessageChannel[];
  businessConnections: BusinessConnection[];
  capabilities: Record<MessagingProvider, ChannelCapability>;
  ai: AiStatus;
  publicBaseUrl: string | null;
}

export interface MessageContact {
  id: string;
  workspaceId?: string;
  provider: MessagingProvider;
  channelId: string;
  externalUserId: string;
  displayName: string;
  username?: string | null;
  avatarUrl?: string | null;
  linkedCustomerId?: number | string | null;
  firstSeenAt?: string | null;
  lastSeenAt?: string | null;
}

export interface MessageConversation {
  id: string;
  workspaceId?: string;
  provider: MessagingProvider;
  channelId: string;
  externalConversationId: string;
  contactId: string;
  /** "bot" for ordinary bot chats, "business" for Telegram Business chats. */
  conversationKind?: "bot" | "business" | string;
  businessConnectionId?: string | null;
  lastInboundAt?: string | null;
  /** Telegram allows business replies for 24 hours after the last inbound message. */
  businessReplyEligibleUntil?: string | null;
  lastMessage: string;
  lastMessageAt: string;
  lastMessageDirection?: MessageDirection | "";
  unreadCount: number;
  status: ConversationStatus | string;
  category: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MessageRecord {
  id: string;
  workspaceId?: string;
  conversationId: string;
  provider: MessagingProvider;
  externalMessageId?: string | null;
  direction: MessageDirection;
  businessConnectionId?: string | null;
  contentType: string;
  text: string;
  attachments: MessageAttachment[];
  status: string;
  errorCode?: string | null;
  edited?: boolean;
  editedAt?: string | null;
  /** Telegram deleted_business_messages tombstone: content is cleared. */
  deleted?: boolean;
  deletedAt?: string | null;
  platformTimestamp: string;
  createdAt: string;
  automated?: boolean;
}

export interface QuickReply {
  id: string;
  workspaceId?: string;
  title: string;
  category: string;
  content: string;
  enabled: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Faq {
  id: string;
  workspaceId?: string;
  /** English question (existing primary field). */
  question: string;
  /** English answer (existing primary field). */
  answer: string;
  /** Myanmar question (optional for backwards compatibility). */
  questionMy?: string;
  /** Myanmar answer (optional for backwards compatibility). */
  answerMy?: string;
  category: string;
  /** Comma-separated English and Myanmar keyword triggers. */
  keywords?: string;
  enabled: boolean;
  /** Excluded from keyword auto-replies; send manually only. */
  manualOnly?: boolean;
  /** Stable starter-library key used for idempotent bulk import. */
  sourceKey?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface FaqDraftCurrent {
  question?: string;
  questionMy?: string;
  answer?: string;
  answerMy?: string;
  keywords?: string;
}

export interface FaqDraftSuggestion {
  question: string;
  questionMy: string;
  answer: string;
  answerMy: string;
  category: string;
  keywords: string;
  manualOnly: boolean;
}

export interface BusinessHoursSettings {
  enabled: boolean;
  start: string;
  end: string;
  timezone: string;
}

export interface AutomationSettings {
  enabled: boolean;
  welcomeEnabled: boolean;
  welcomeMessage: string;
  businessHoursMessage: string;
  faqAutoReplyEnabled: boolean;
  handoverMessage: string;
}

export interface MessagingSettings {
  workspaceId?: string;
  policies: string;
  businessHours: BusinessHoursSettings;
  automation: AutomationSettings;
  updatedAt?: string;
}

export interface CustomerLinkOption {
  customer_id: string | number;
  full_name: string;
  phone_number: string;
  status: string;
  plan_name?: string | null;
  expires_at?: string | null;
}

export interface LinkedCustomerDetail {
  customerId: string | number;
  fullName: string;
  phoneNumber: string;
  customerStatus: string;
  subscriptionStatus: string;
  planName: string | null;
  expiryDate: string | null;
}

export interface SendMessagePayload {
  text: string;
  attachment?: {
    fileName: string;
    mimeType: string;
    dataBase64: string;
  };
}

export interface AiLogEntry {
  id: string;
  type: string;
  conversationId?: string | null;
  provider?: string | null;
  model?: string | null;
  adminUid?: string | null;
  outputPreview?: string;
  sentAutomatically?: boolean;
  createdAt?: string;
}
