// Application ports for the messaging module. Presentation talks to use cases
// through the composition root; infrastructure adapters implement these ports.

import type {
  BusinessConnection,
  ChannelsResponse,
  ChannelCapability,
  MessageChannel,
  MessageContact,
  MessageConversation,
  MessageRecord,
  MessagingProvider,
  MessagingSettings,
  QuickReply,
  SendMessagePayload,
  LinkedCustomerDetail,
  CustomerLinkOption,
} from "../../domain/messaging/entities";
import type { FaqDraftRequest, FaqDraftResult } from "../../domain/faq/entities";

export type Unsubscribe = () => void;

export interface ConversationRepository {
  subscribeConversations(
    onData: (conversations: MessageConversation[]) => void,
    onError: (error: Error) => void
  ): Unsubscribe;
  subscribeContacts(
    onData: (contacts: MessageContact[]) => void,
    onError: (error: Error) => void
  ): Unsubscribe;
  subscribeChannels(
    onData: (channels: MessageChannel[]) => void,
    onError: (error: Error) => void
  ): Unsubscribe;
  subscribeMessages(
    conversationId: string,
    onData: (messages: MessageRecord[]) => void,
    onError: (error: Error) => void
  ): Unsubscribe;
  markConversationRead(conversationId: string): Promise<void>;
  updateConversationMetadata(
    conversationId: string,
    patch: { status?: string; category?: string; notes?: string }
  ): Promise<void>;
  linkContactToCustomer(contactId: string, customerId: number | null): Promise<void>;
}

export interface QuickReplyRepository {
  subscribeQuickReplies(
    onData: (replies: QuickReply[]) => void,
    onError: (error: Error) => void
  ): Unsubscribe;
  createQuickReply(input: {
    title: string;
    category: string;
    content: string;
    enabled: boolean;
  }): Promise<void>;
  updateQuickReply(
    id: string,
    patch: Partial<Pick<QuickReply, "title" | "category" | "content" | "enabled">>
  ): Promise<void>;
  deleteQuickReply(id: string): Promise<void>;
}

export interface MessagingSettingsRepository {
  subscribeMessagingSettings(
    onData: (settings: MessagingSettings) => void,
    onError: (error: Error) => void
  ): Unsubscribe;
  saveMessagingSettings(settings: MessagingSettings): Promise<void>;
}

export interface LinkedCustomerRepository {
  searchLinkableCustomers(searchText: string): Promise<CustomerLinkOption[]>;
  getLinkedCustomerDetail(customerId: string | number): Promise<LinkedCustomerDetail | null>;
}

export interface MessagingApiPort {
  getChannels(): Promise<ChannelsResponse>;
  getProviderStatus(provider: MessagingProvider): Promise<{
    provider: MessagingProvider;
    capability: ChannelCapability;
    channel: MessageChannel | null;
    businessConnections?: BusinessConnection[];
  }>;
  connectTelegram(botToken: string): Promise<{ channel: MessageChannel; webhookUrl: string }>;
  disconnectProvider(provider: MessagingProvider): Promise<{ channel: MessageChannel }>;
  refreshBusinessConnections(provider?: MessagingProvider): Promise<{
    connections: BusinessConnection[];
    failures: Array<{ businessConnectionId: string; code: string; error: string }>;
  }>;
  sendMessage(
    conversationId: string,
    payload: SendMessagePayload
  ): Promise<{ message: MessageRecord }>;
  suggestReply(conversationId: string): Promise<{ suggestion: string; model: string }>;
  summarizeConversation(conversationId: string): Promise<{ summary: string; model: string }>;
  generateFaqDraft(input: FaqDraftRequest): Promise<FaqDraftResult>;
}
