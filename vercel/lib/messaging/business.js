// Telegram Business Connection helpers: payload normalization and reply
// eligibility. Pure functions only (no Firestore/HTTP imports) so the rules can
// be unit tested without credentials.

import { MessagingError } from "./errors.js";

// Telegram lets a business bot reply only in private chats that received an
// incoming message in the last 24 hours (BusinessBotRights.can_reply).
export const BUSINESS_REPLY_WINDOW_MS = 24 * 60 * 60 * 1000;

// Every documented BusinessBotRights flag. Missing flags are normalized to
// false so the portal never implies a permission Telegram did not grant.
const RIGHT_KEYS = [
  "can_reply",
  "can_read_messages",
  "can_delete_sent_messages",
  "can_delete_all_messages",
  "can_edit_name",
  "can_edit_bio",
  "can_edit_profile_photo",
  "can_edit_username",
  "can_change_gift_settings",
  "can_view_gifts_and_details",
  "can_view_gifts",
  "can_manage_stories",
];

export function normalizeRights(raw) {
  const rights = {};
  for (const key of RIGHT_KEYS) rights[key] = Boolean(raw?.[key]);
  return rights;
}

function displayNameFor(user) {
  const name = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  if (name) return name;
  if (user.username) return `@${user.username}`;
  return user.id != null ? `Telegram user ${user.id}` : "Telegram business account";
}

// Maps a Telegram `BusinessConnection` object onto the stored document shape.
// `date` is the connection creation time and is only used as a fallback by the
// store, which keeps the original `connectedAt` across updates.
export function normalizeBusinessConnection(raw) {
  if (!raw || typeof raw !== "object" || raw.id == null) {
    throw new MessagingError("Invalid Telegram business connection payload.", {
      status: 400,
      code: "TELEGRAM_INVALID_BUSINESS_CONNECTION",
    });
  }
  const user = raw.user && typeof raw.user === "object" ? raw.user : {};
  return {
    businessConnectionId: String(raw.id),
    isEnabled: Boolean(raw.is_enabled),
    user: {
      id: user.id != null ? String(user.id) : null,
      name: displayNameFor(user),
      firstName: user.first_name || null,
      lastName: user.last_name || null,
      username: user.username || null,
      isPremium: Boolean(user.is_premium),
    },
    userChatId: raw.user_chat_id != null ? String(raw.user_chat_id) : null,
    rights: normalizeRights(raw.rights),
    connectedAt: raw.date ? new Date(Number(raw.date) * 1000).toISOString() : null,
  };
}

// Business chats are keyed by connection + chat so the same customer can hold
// separate conversations with the bot and with the business account.
export function businessExternalConversationId(businessConnectionId, chatId) {
  return `business:${businessConnectionId}:${chatId}`;
}

export function parseBusinessExternalConversationId(value) {
  const match = String(value || "").match(/^business:([^:]+):(.+)$/);
  if (!match) return null;
  return { businessConnectionId: match[1], chatId: match[2] };
}

export function businessReplyEligibleUntil(lastInboundAt) {
  const parsed = Date.parse(String(lastInboundAt || ""));
  if (Number.isNaN(parsed)) return null;
  return new Date(parsed + BUSINESS_REPLY_WINDOW_MS).toISOString();
}

export function isBusinessReplyWindowOpen(conversation, now = Date.now()) {
  const until = Date.parse(String(conversation?.businessReplyEligibleUntil || ""));
  if (Number.isNaN(until)) return true; // Unknown window: let Telegram decide.
  return until > now;
}

// Fail closed before calling Telegram. A business conversation must never fall
// back to an ordinary bot message when the connection is missing or disabled.
export function evaluateBusinessReply({ connection, conversation, now = Date.now() }) {
  if (!connection) {
    throw new MessagingError(
      "This conversation belongs to a Telegram Business account, but its connection record is missing. Refresh the business connection in Channels.",
      { status: 409, code: "BUSINESS_CONNECTION_NOT_FOUND" }
    );
  }
  if (connection.isEnabled === false) {
    throw new MessagingError(
      "The Telegram Business connection is disabled. Reconnect the bot in your Telegram Business settings.",
      { status: 409, code: "BUSINESS_CONNECTION_DISABLED" }
    );
  }
  if (connection.rights?.can_reply !== true) {
    throw new MessagingError(
      'Telegram did not grant the "Reply to messages" business permission, so the portal cannot reply as your account.',
      { status: 403, code: "BUSINESS_REPLY_NOT_PERMITTED" }
    );
  }
  if (!isBusinessReplyWindowOpen(conversation, now)) {
    throw new MessagingError(
      "Telegram's 24-hour business reply window has expired for this chat. Wait for the customer to send a new message, then reply.",
      { status: 409, code: "BUSINESS_REPLY_WINDOW_EXPIRED" }
    );
  }
  return true;
}
