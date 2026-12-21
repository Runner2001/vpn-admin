// TikTok Business Messaging adapter scaffold. TikTok access requires developer
// registration and approval; an unapproved deployment must never appear connected.

import { MessagingError, ProviderNotConfiguredError } from "../errors.js";

const REQUIRED_ENV = [
  "TIKTOK_APP_ID",
  "TIKTOK_APP_SECRET",
  "TIKTOK_BUSINESS_ACCOUNT_ID",
  "TIKTOK_ACCESS_TOKEN",
];

function missingEnv() {
  return REQUIRED_ENV.filter((name) => !String(process.env[name] || "").trim());
}

export const tiktokAdapter = {
  provider: "tiktok",
  label: "TikTok",
  capabilities() {
    const missing = missingEnv();
    return {
      provider: "tiktok",
      label: "TikTok",
      available: false,
      configured: missing.length === 0,
      missing,
      note:
        "TikTok Business Messaging requires developer registration and API approval. Live authorization and messaging are not enabled in this build; the channel will not show as connected until approved.",
    };
  },

  async inspectCredentials() {
    throw this.connectUnavailable();
  },

  connectUnavailable() {
    const missing = missingEnv();
    if (missing.length) return new ProviderNotConfiguredError("TikTok", missing);
    return new MessagingError(
      "TikTok Business Messaging authorization is not enabled yet and requires platform approval.",
      { status: 501, code: "PROVIDER_NOT_IMPLEMENTED" }
    );
  },

  async configureWebhook() {
    throw this.connectUnavailable();
  },

  async removeWebhook() {},

  verifyWebhook() {
    throw new ProviderNotConfiguredError("TikTok", missingEnv());
  },

  normalizeWebhook() {
    return { externalEventId: "unknown", messageType: "ignored", events: [] };
  },

  async sendMessage() {
    throw this.connectUnavailable();
  },
};
