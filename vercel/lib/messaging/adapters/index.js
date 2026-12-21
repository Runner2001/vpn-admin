// Common channel adapter interface:
//   provider, label
//   capabilities() -> { provider, label, available, configured, missing[], note }
//   inspectCredentials({ ...secrets }) -> provider account metadata
//   configureWebhook({ channelId, webhookSecret, publicBaseUrl, ...secrets }) -> { url }
//   removeWebhook({ ...secrets })
//   verifyWebhook(req, secrets)
//   normalizeWebhook(payload) -> { externalEventId, messageType, events[] }
//   sendMessage({ secrets, channel, conversation, contact, text, attachment })
//     -> { externalMessageId, status, contentType }

import { telegramAdapter } from "./telegram.js";
import { messengerAdapter } from "./messenger.js";
import { tiktokAdapter } from "./tiktok.js";
import { MessagingError } from "../errors.js";

const ADAPTERS = {
  telegram: telegramAdapter,
  messenger: messengerAdapter,
  tiktok: tiktokAdapter,
};

export function getAdapter(provider) {
  const adapter = ADAPTERS[String(provider || "").toLowerCase()];
  if (!adapter) {
    throw new MessagingError(`Unsupported messaging provider "${provider}".`, {
      status: 400,
      code: "UNSUPPORTED_PROVIDER",
    });
  }
  return adapter;
}

export function listAdapterCapabilities() {
  return Object.values(ADAPTERS).map((adapter) => adapter.capabilities());
}
