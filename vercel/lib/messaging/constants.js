// Shared constants for the messaging API. Keep values in sync with
// `src/types/messaging.ts` and `firestore.rules` where relevant.

export const WORKSPACE_ID = process.env.MESSAGING_WORKSPACE_ID || "default";

// Mirrors the admin UID allow-list in `firestore.rules`. The `ADMIN_UIDS`
// environment variable can override this list without a code change.
export const DEFAULT_ADMIN_UIDS = [
  "oVqHk8HhfvhwuCpAyYGbCSv1euE2",
  "1ikwh11UAaZwKKTjtvVVkBMtjpt1",
];

export const COLLECTIONS = {
  channels: "messageChannels",
  secrets: "messageChannelSecrets",
  businessConnections: "messageBusinessConnections",
  contacts: "messageContacts",
  conversations: "messageConversations",
  messages: "messageMessages",
  webhookEvents: "messageWebhookEvents",
  quickReplies: "messageQuickReplies",
  faqs: "messageFaqs",
  settings: "messageSettings",
  aiLogs: "messageAiLogs",
};

export const PROVIDERS = ["telegram", "messenger", "tiktok"];

export const CATEGORIES = [
  "New Inquiry",
  "Pricing Inquiry",
  "Purchase Inquiry",
  "Payment",
  "Renewal",
  "Technical Support",
  "General Question",
];

export const CONVERSATION_STATUSES = ["open", "pending", "resolved"];

// Default AI/automation settings document id (one workspace per document).
export const SETTINGS_DOC_ID = WORKSPACE_ID;
