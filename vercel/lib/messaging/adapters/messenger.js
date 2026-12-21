// Facebook Messenger adapter scaffold. Live OAuth/Page authorization is not
// enabled in this build; the adapter reports its real configuration status and
// refuses to pretend a channel is connected.

import { MessagingError, ProviderNotConfiguredError } from "../errors.js";

const REQUIRED_ENV = [
  "MESSENGER_APP_ID",
  "MESSENGER_APP_SECRET",
  "MESSENGER_VERIFY_TOKEN",
  "MESSENGER_PAGE_ACCESS_TOKEN",
];

function missingEnv() {
  return REQUIRED_ENV.filter((name) => !String(process.env[name] || "").trim());
}

export const messengerAdapter = {
  provider: "messenger",
  label: "Facebook Messenger",
  capabilities() {
    const missing = missingEnv();
    return {
      provider: "messenger",
      label: "Facebook Messenger",
      available: false,
      configured: missing.length === 0,
      missing,
      note:
        "Official Meta OAuth and Page authorization flow is not enabled in this build. Configure the Meta app credentials and complete review before connecting a Page. Personal Facebook inboxes are never accessed.",
    };
  },

  async inspectCredentials() {
    throw this.connectUnavailable();
  },

  connectUnavailable() {
    const missing = missingEnv();
    if (missing.length) return new ProviderNotConfiguredError("Facebook Messenger", missing);
    return new MessagingError(
      "Facebook Messenger integration requires the official Meta OAuth/Page connection flow, which is not enabled yet.",
      { status: 501, code: "PROVIDER_NOT_IMPLEMENTED" }
    );
  },

  async configureWebhook() {
    throw this.connectUnavailable();
  },

  async removeWebhook() {},

  verifyWebhook() {
    throw new ProviderNotConfiguredError("Facebook Messenger", missingEnv());
  },

  normalizeWebhook() {
    return { externalEventId: "unknown", messageType: "ignored", events: [] };
  },

  async sendMessage() {
    throw this.connectUnavailable();
  },
};
