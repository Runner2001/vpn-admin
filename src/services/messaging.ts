// Composition root for the messaging module.
//
// Layer wiring:
//   domain       -> entities, constants, FAQ rules/library (no framework code)
//   application  -> use cases and ports (FAQ + messaging)
//   infrastructure -> Firestore repositories and the Vercel API client
//   presentation -> React components/hooks calling the bound use cases below
//
// Existing imports from components continue to use this module; they receive
// orchestrated use cases rather than raw Firestore logic.

import { createFaqUseCases } from "../application/faq/useCases";
import { createMessagingUseCases } from "../application/messaging/useCases";
import {
  CONVERSATION_CATEGORIES as DOMAIN_CONVERSATION_CATEGORIES,
  DEFAULT_MESSAGING_SETTINGS as DOMAIN_DEFAULT_MESSAGING_SETTINGS,
  DEFAULT_WORKSPACE_ID,
  PROVIDER_LABELS as DOMAIN_PROVIDER_LABELS,
  QUICK_REPLY_CATEGORIES as DOMAIN_QUICK_REPLY_CATEGORIES,
} from "../domain/messaging/constants";
import { firestoreConversationRepository } from "../infrastructure/firebase/conversationRepository";
import { firestoreFaqRepository } from "../infrastructure/firebase/faqRepository";
import { firestoreLinkedCustomerRepository } from "../infrastructure/firebase/linkedCustomerRepository";
import { firestoreMessagingSettingsRepository } from "../infrastructure/firebase/messagingSettingsRepository";
import { firestoreQuickReplyRepository } from "../infrastructure/firebase/quickReplyRepository";
import {
  aiStatusLabel,
  httpMessagingApi,
  isMessagingApiConfigured,
  MESSAGING_API_URL,
  MessagingApiError,
} from "../infrastructure/http/messagingApiClient";

export const MESSAGING_WORKSPACE_ID = DEFAULT_WORKSPACE_ID;
export const CONVERSATION_CATEGORIES = DOMAIN_CONVERSATION_CATEGORIES;
export const QUICK_REPLY_CATEGORIES = DOMAIN_QUICK_REPLY_CATEGORIES;
export const PROVIDER_LABELS = DOMAIN_PROVIDER_LABELS;
export const DEFAULT_MESSAGING_SETTINGS = DOMAIN_DEFAULT_MESSAGING_SETTINGS;

export { aiStatusLabel, isMessagingApiConfigured, MESSAGING_API_URL, MessagingApiError };
export { faqMatchKeys } from "../domain/faq/rules";
export type {
  FaqBulkImportResult,
  FaqImportInput,
} from "../domain/faq/entities";

const faqUseCases = createFaqUseCases(firestoreFaqRepository, {
  generate: (input) => httpMessagingApi.generateFaqDraft(input),
});

const messaging = createMessagingUseCases({
  conversations: firestoreConversationRepository,
  quickReplies: firestoreQuickReplyRepository,
  settings: firestoreMessagingSettingsRepository,
  linkedCustomers: firestoreLinkedCustomerRepository,
  api: httpMessagingApi,
  faq: faqUseCases,
});

export const messagingApi = httpMessagingApi;

/* Messaging use cases */
export const subscribeConversations = messaging.subscribeConversations;
export const subscribeContacts = messaging.subscribeContacts;
export const subscribeChannels = messaging.subscribeChannels;
export const subscribeMessages = messaging.subscribeMessages;
export const subscribeQuickReplies = messaging.subscribeQuickReplies;
export const subscribeMessagingSettings = messaging.subscribeMessagingSettings;
export const markConversationRead = messaging.markConversationRead;
export const updateConversationMetadata = messaging.updateConversationMetadata;
export const linkContactToCustomer = messaging.linkContactToCustomer;
export const createQuickReply = messaging.createQuickReply;
export const updateQuickReply = messaging.updateQuickReply;
export const deleteQuickReply = messaging.deleteQuickReply;
export const saveMessagingSettings = messaging.saveMessagingSettings;
export const searchLinkableCustomers = messaging.searchLinkableCustomers;
export const getLinkedCustomerDetail = messaging.getLinkedCustomerDetail;

/* FAQ use cases */
export const subscribeFaqs = messaging.subscribeFaqs;
export const createFaq = messaging.createFaq;
export const updateFaq = messaging.updateFaq;
export const deleteFaq = messaging.deleteFaq;
export const toggleFaqEnabled = messaging.toggleFaqEnabled;
export const bulkCreateFaqs = messaging.importFaqs;
export const generateFaqDraft = messaging.generateFaqDraft;
