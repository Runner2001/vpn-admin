// Official Telegram Bot API adapter. Only this file knows Telegram's payload
// shapes; the rest of the messaging backend uses the normalized structures.
// Supports ordinary private bot chats and Telegram Business Connections
// (business_connection / business_message / edited_business_message /
// deleted_business_messages + business_connection_id replies).

import { timingSafeEqualStrings } from "../crypto.js";
import { MessagingError } from "../errors.js";
import {
  businessExternalConversationId,
  evaluateBusinessReply,
  normalizeBusinessConnection,
  parseBusinessExternalConversationId,
} from "../business.js";

const API_BASE = "https://api.telegram.org";
const REQUEST_TIMEOUT_MS = 15000;

// Ordinary bot updates are kept for existing chats; the business_* types are
// only delivered after the Telegram account connects this bot in Business Mode.
const ALLOWED_UPDATES = [
  "message",
  "edited_message",
  "business_connection",
  "business_message",
  "edited_business_message",
  "deleted_business_messages",
];

async function telegramRequest(token, method, { body, formData } = {}) {
  const url = `${API_BASE}/bot${token}/${method}`;
  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: formData ? undefined : { "Content-Type": "application/json" },
      body: formData || JSON.stringify(body || {}),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    throw new MessagingError(
      timedOut ? "Telegram did not respond in time." : "Could not reach Telegram.",
      { status: 502, code: timedOut ? "TELEGRAM_TIMEOUT" : "TELEGRAM_UNREACHABLE" }
    );
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.ok) {
    const description =
      typeof payload?.description === "string" ? payload.description.slice(0, 200) : "request rejected";
    const requestError = new MessagingError(`Telegram ${method} failed: ${description}`, {
      status: 502,
      code: `TELEGRAM_${response.status}`,
    });
    requestError.description = description;
    requestError.telegramErrorCode = payload?.error_code ?? response.status;
    throw requestError;
  }
  return payload.result;
}

function toIsoDate(unixSeconds) {
  if (unixSeconds == null) return null;
  const parsed = Number(unixSeconds);
  if (!Number.isFinite(parsed)) return null;
  return new Date(parsed * 1000).toISOString();
}

function normalizeMessageContent(message) {
  let contentType = "text";
  let text = String(message.text || message.caption || "");
  const attachments = [];

  if (Array.isArray(message.photo) && message.photo.length) {
    const largest = message.photo[message.photo.length - 1];
    contentType = "image";
    attachments.push({
      type: "image",
      fileId: largest.file_id,
      fileName: null,
      mimeType: "image/jpeg",
      fileSize: largest.file_size != null ? Number(largest.file_size) : null,
    });
  } else if (message.document) {
    contentType = "document";
    attachments.push({
      type: "document",
      fileId: message.document.file_id,
      fileName: message.document.file_name || null,
      mimeType: message.document.mime_type || null,
      fileSize: message.document.file_size != null ? Number(message.document.file_size) : null,
    });
  } else if (message.voice || message.audio) {
    const audio = message.voice || message.audio;
    contentType = "audio";
    attachments.push({
      type: "audio",
      fileId: audio.file_id,
      fileName: audio.file_name || null,
      mimeType: audio.mime_type || null,
      fileSize: audio.file_size != null ? Number(audio.file_size) : null,
    });
  } else if (message.video) {
    contentType = "video";
    attachments.push({
      type: "video",
      fileId: message.video.file_id,
      fileName: message.video.file_name || null,
      mimeType: message.video.mime_type || null,
      fileSize: message.video.file_size != null ? Number(message.video.file_size) : null,
    });
  } else if (message.sticker) {
    contentType = "sticker";
    attachments.push({
      type: "sticker",
      fileId: message.sticker.file_id,
      fileName: null,
      mimeType: "image/webp",
      fileSize: message.sticker.file_size != null ? Number(message.sticker.file_size) : null,
    });
  } else if (!message.text && message.caption) {
    text = String(message.caption);
  }
  if (!attachments.length && !String(message.text || message.caption || "").trim()) {
    contentType = "other";
  }
  return { contentType, text, attachments };
}

function normalizeIncomingMessage(message, { businessConnectionId = null } = {}) {
  const { contentType, text, attachments } = normalizeMessageContent(message);
  const isBusiness = Boolean(businessConnectionId);
  // In a business chat, `chat` is the customer while `from` can be the business
  // account owner (messages the owner sent from the Telegram app). Keep the
  // customer identity keyed on the chat, not the sender.
  const contactSource = isBusiness ? message.chat : message.from;
  const fallbackLabel = isBusiness
    ? `Telegram customer ${message.chat.id}`
    : `Telegram user ${message.from.id}`;
  const displayName =
    [contactSource.first_name, contactSource.last_name].filter(Boolean).join(" ") ||
    contactSource.username ||
    fallbackLabel;

  return {
    externalConversationId: isBusiness
      ? businessExternalConversationId(businessConnectionId, message.chat.id)
      : String(message.chat.id),
    externalUserId: String(isBusiness ? message.chat.id : message.from.id),
    externalMessageId: String(message.message_id),
    senderExternalId: message.from?.id != null ? String(message.from.id) : null,
    businessConnectionId: isBusiness ? businessConnectionId : null,
    contentType,
    text,
    attachments,
    platformTimestamp: toIsoDate(message.date),
    editTimestamp: toIsoDate(message.edit_date),
    contact: {
      displayName,
      username: contactSource.username || null,
      avatarUrl: null,
    },
  };
}

function ignoredUpdate(externalEventId, messageType) {
  return { externalEventId, messageType, events: [], connectionEvents: [], deletions: [] };
}

function mapBusinessSendError(error) {
  if (!(error instanceof MessagingError)) return error;
  const lower = String(error.description || error.message || "").toLowerCase();
  if (lower.includes("business_connection") || lower.includes("business connection")) {
    return new MessagingError(
      "Telegram rejected the business_connection_id: the connection is invalid, disabled, or no longer belongs to this bot. Reconnect the bot in Telegram Business settings, then refresh Channels.",
      { status: 409, code: "BUSINESS_CONNECTION_INVALID" }
    );
  }
  if (
    lower.includes("chat_write_forbidden") ||
    lower.includes("not enough rights") ||
    lower.includes("have no rights") ||
    lower.includes("not enough permission")
  ) {
    return new MessagingError(
      'Telegram rejected the business reply: the bot lacks the "Reply to messages" permission or the 24-hour reply window has expired.',
      { status: 403, code: "BUSINESS_REPLY_FORBIDDEN" }
    );
  }
  if (lower.includes("chat not found") || lower.includes("chat_not_found")) {
    return new MessagingError("Telegram could not find this business chat. It may have been deleted.", {
      status: 409,
      code: "BUSINESS_CHAT_NOT_FOUND",
    });
  }
  if (String(error.code || "") === "TELEGRAM_403") {
    return new MessagingError(
      "Telegram refused to send this business reply. Check the business connection status and permissions in Channels.",
      { status: 403, code: "BUSINESS_REPLY_REJECTED" }
    );
  }
  return error;
}

export const telegramAdapter = {
  provider: "telegram",
  label: "Telegram",
  capabilities() {
    return {
      provider: "telegram",
      label: "Telegram",
      available: true,
      configured: true,
      missing: [],
      note: "Connect a BotFather bot token for ordinary private chats with the bot. To answer messages sent to your personal Telegram account, enable Telegram Business and connect this bot in Telegram Settings → Business → Chatbots; the business connection is detected automatically and replies use business_connection_id.",
    };
  },

  async inspectCredentials({ botToken }) {
    let me;
    try {
      me = await telegramRequest(botToken, "getMe", { body: {} });
    } catch (error) {
      const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
      if (code === "TELEGRAM_400" || code === "TELEGRAM_401" || code === "TELEGRAM_404") {
        throw new MessagingError("Telegram rejected the bot token. Check the token from BotFather.", {
          status: 400,
          code: "TELEGRAM_INVALID_TOKEN",
        });
      }
      throw error;
    }
    if (!me?.id || !me?.is_bot) {
      throw new MessagingError("Telegram did not return a valid bot account.", {
        status: 400,
        code: "TELEGRAM_INVALID_TOKEN",
      });
    }
    return me;
  },

  async configureWebhook({ channelId, webhookSecret, publicBaseUrl, botToken }) {
    if (!publicBaseUrl) {
      throw new MessagingError(
        "Unable to determine the public Vercel URL for the Telegram webhook. Set MESSAGING_PUBLIC_URL.",
        { status: 503, code: "PUBLIC_URL_MISSING" }
      );
    }
    const url = `${publicBaseUrl.replace(/\/+$/, "")}/api/messaging/webhooks/telegram?channelId=${encodeURIComponent(channelId)}`;
    await telegramRequest(botToken, "setWebhook", {
      body: {
        url,
        secret_token: webhookSecret,
        allowed_updates: ALLOWED_UPDATES,
      },
    });
    return { url };
  },

  async removeWebhook({ botToken }) {
    try {
      await telegramRequest(botToken, "deleteWebhook", { body: {} });
    } catch {
      // Disconnecting should still succeed if Telegram is temporarily unreachable.
    }
  },

  // Look up a single business connection by id (used to refresh status and when
  // a business_message arrives before the corresponding business_connection).
  async fetchBusinessConnection({ botToken, businessConnectionId }) {
    let raw;
    try {
      raw = await telegramRequest(botToken, "getBusinessConnection", {
        body: { business_connection_id: businessConnectionId },
      });
    } catch (error) {
      const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
      if (code === "TELEGRAM_400" || code === "TELEGRAM_404") {
        throw new MessagingError(
          "Telegram no longer recognizes this business connection. Reconnect the bot in your Telegram Business settings.",
          { status: 409, code: "BUSINESS_CONNECTION_INVALID" }
        );
      }
      throw error;
    }
    return normalizeBusinessConnection(raw);
  },

  verifyWebhook(req, secrets) {
    const provided = String(req.headers["x-telegram-bot-api-secret-token"] || "");
    if (!timingSafeEqualStrings(provided, secrets.webhookSecret)) {
      throw new MessagingError("Telegram webhook secret did not match.", {
        status: 401,
        code: "WEBHOOK_SECRET_INVALID",
      });
    }
  },

  normalizeWebhook(payload) {
    if (!payload || typeof payload !== "object" || payload.update_id == null) {
      throw new MessagingError("Invalid Telegram update payload.", {
        status: 400,
        code: "TELEGRAM_INVALID_UPDATE",
      });
    }
    const updateId = String(payload.update_id);

    if (payload.business_connection) {
      return {
        externalEventId: updateId,
        messageType: "business_connection",
        events: [],
        connectionEvents: [normalizeBusinessConnection(payload.business_connection)],
        deletions: [],
      };
    }

    if (payload.deleted_business_messages) {
      const deleted = payload.deleted_business_messages;
      if (
        !deleted.business_connection_id ||
        deleted.chat?.id == null ||
        !Array.isArray(deleted.message_ids)
      ) {
        return ignoredUpdate(updateId, "ignored_invalid_business_delete");
      }
      if (deleted.chat.type && deleted.chat.type !== "private") {
        return ignoredUpdate(updateId, "ignored_non_private");
      }
      return {
        externalEventId: updateId,
        messageType: "deleted_business_messages",
        events: [],
        connectionEvents: [],
        deletions: [
          {
            businessConnectionId: String(deleted.business_connection_id),
            externalConversationId: businessExternalConversationId(
              deleted.business_connection_id,
              deleted.chat.id
            ),
            externalMessageIds: deleted.message_ids.map((id) => String(id)),
          },
        ],
      };
    }

    if (payload.business_message || payload.edited_business_message) {
      const edited = Boolean(payload.edited_business_message);
      const message = payload.business_message || payload.edited_business_message;
      if (!message.chat || !message.from || message.business_connection_id == null) {
        return ignoredUpdate(updateId, "ignored_invalid_business_message");
      }
      if (message.chat.type !== "private") {
        return ignoredUpdate(updateId, "ignored_non_private");
      }
      if (message.from.is_bot) {
        return ignoredUpdate(updateId, "ignored_bot");
      }
      const normalized = normalizeIncomingMessage(message, {
        businessConnectionId: String(message.business_connection_id),
      });
      return {
        externalEventId: updateId,
        messageType: edited ? "edited_business_message" : "business_message",
        events: [{ ...normalized, edited }],
        connectionEvents: [],
        deletions: [],
      };
    }

    const edited = Boolean(payload.edited_message);
    const message = payload.message || payload.edited_message;
    if (!message || !message.chat || !message.from) {
      return ignoredUpdate(updateId, "ignored");
    }
    // Ordinary scope: private customer-to-bot conversations only.
    if (message.chat.type !== "private") {
      return ignoredUpdate(updateId, "ignored_non_private");
    }
    if (message.from.is_bot) {
      return ignoredUpdate(updateId, "ignored_bot");
    }
    const normalized = normalizeIncomingMessage(message);
    return {
      externalEventId: updateId,
      messageType: edited ? "edited_message" : "message",
      events: [{ ...normalized, edited }],
      connectionEvents: [],
      deletions: [],
    };
  },

  async sendMessage({ secrets, channel, conversation, contact, text, attachment, businessConnection = null }) {
    const token = secrets.botToken;
    const businessConnectionId = conversation.businessConnectionId || null;
    let chatId = String(conversation.externalConversationId);

    if (businessConnectionId) {
      // Validate before any Telegram call so a business conversation can never
      // silently fall back to a normal bot message.
      const parsed = parseBusinessExternalConversationId(conversation.externalConversationId);
      if (!parsed || parsed.businessConnectionId !== businessConnectionId) {
        throw new MessagingError(
          "This business conversation is missing its Telegram chat id. Refresh the conversation list and try again.",
          { status: 409, code: "BUSINESS_CHAT_ID_INVALID" }
        );
      }
      chatId = parsed.chatId;
      evaluateBusinessReply({ connection: businessConnection, conversation });
    }

    const trimmedText = String(text || "").trim();

    if (attachment) {
      const raw = Buffer.from(String(attachment.dataBase64 || ""), "base64");
      if (!raw.length) {
        throw new MessagingError("Attachment is empty.", { status: 400, code: "ATTACHMENT_EMPTY" });
      }
      const isImage = String(attachment.mimeType || "").startsWith("image/");
      const method = isImage ? "sendPhoto" : "sendDocument";
      const fieldName = isImage ? "photo" : "document";
      const fileName = String(attachment.fileName || (isImage ? "photo.jpg" : "attachment.bin")).replace(/[^\w.\- ()]/g, "_");
      const form = new FormData();
      form.set("chat_id", chatId);
      if (businessConnectionId) form.set("business_connection_id", businessConnectionId);
      if (trimmedText) form.set("caption", trimmedText.slice(0, 1024));
      const blob = new Blob([raw], { type: attachment.mimeType || "application/octet-stream" });
      form.set(fieldName, blob, fileName);
      let result;
      try {
        result = await telegramRequest(token, method, { formData: form });
      } catch (error) {
        throw businessConnectionId ? mapBusinessSendError(error) : error;
      }
      return {
        externalMessageId: result?.message_id != null ? String(result.message_id) : null,
        status: "sent",
        contentType: isImage ? "image" : "document",
      };
    }

    if (!trimmedText) {
      throw new MessagingError("Message text is required.", { status: 400, code: "MESSAGE_EMPTY" });
    }
    const body = { chat_id: chatId, text: trimmedText };
    if (businessConnectionId) body.business_connection_id = businessConnectionId;
    let result;
    try {
      result = await telegramRequest(token, "sendMessage", { body });
    } catch (error) {
      throw businessConnectionId ? mapBusinessSendError(error) : error;
    }
    return {
      externalMessageId: result?.message_id != null ? String(result.message_id) : null,
      status: "sent",
      contentType: "text",
    };
  },
};
