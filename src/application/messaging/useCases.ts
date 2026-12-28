// Messaging application use cases assembled from the injected ports.

import type {
  ConversationRepository,
  LinkedCustomerRepository,
  MessagingApiPort,
  MessagingSettingsRepository,
  QuickReplyRepository,
} from "./ports";
import type { FaqUseCases } from "../faq/ports";

export interface MessagingUseCaseDependencies {
  conversations: ConversationRepository;
  quickReplies: QuickReplyRepository;
  settings: MessagingSettingsRepository;
  linkedCustomers: LinkedCustomerRepository;
  api: MessagingApiPort;
  faq: FaqUseCases;
}

export function createMessagingUseCases(dependencies: MessagingUseCaseDependencies) {
  const { conversations, quickReplies, settings, linkedCustomers, api, faq } = dependencies;
  return {
    ...conversations,
    ...quickReplies,
    ...settings,
    ...linkedCustomers,
    ...faq,
    messagingApi: api,
  };
}
