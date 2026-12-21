// High-level Firestore persistence helpers for the messaging feature.

import { randomUUID } from "node:crypto";
import { COLLECTIONS, SETTINGS_DOC_ID, WORKSPACE_ID } from "./constants.js";
import { sha256Hex } from "./crypto.js";
import { decryptJson, encryptJson } from "./crypto.js";
import { businessReplyEligibleUntil } from "./business.js";
import {
  createDocIfAbsent,
  deleteDoc,
  getDoc,
  runQuery,
  setDoc,
  updateDoc,
} from "./firestore.js";
import { MessagingError } from "./errors.js";

export const nowIso = () => new Date().toISOString();

export function contactIdFor(provider, channelId, externalUserId) {
  return `ct_${sha256Hex(`${WORKSPACE_ID}:${provider}:${channelId}:${externalUserId}`).slice(0, 28)}`;
}

export function conversationIdFor(provider, channelId, externalConversationId) {
  return `cv_${sha256Hex(`${WORKSPACE_ID}:${provider}:${channelId}:${externalConversationId}`).slice(0, 28)}`;
}

export function incomingMessageIdFor(conversationId, externalMessageId) {
  return `ms_${sha256Hex(`${conversationId}:${externalMessageId}`).slice(0, 28)}`;
}

export function webhookEventIdFor(provider, externalEventId) {
  return `we_${sha256Hex(`${provider}:${externalEventId}`).slice(0, 28)}`;
}

export function businessConnectionIdFor(provider, channelId, businessConnectionId) {
  return `bc_${sha256Hex(`${WORKSPACE_ID}:${provider}:${channelId}:${businessConnectionId}`).slice(0, 28)}`;
}

function newDocId(prefix) {
  return `${prefix}_${randomUUID()}`;
}

/* ------------------------------------------------------------------ */
/* Channels and secrets                                                */
/* ------------------------------------------------------------------ */

export async function listChannels(provider) {
  const filters = provider ? [{ field: "provider", value: provider }] : [];
  const rows = await runQuery(COLLECTIONS.channels, filters);
  return rows.filter((row) => (row.workspaceId || WORKSPACE_ID) === WORKSPACE_ID);
}

// Returns the single channel for a provider in this workspace (Telegram-first
// design supports one connected bot per workspace/provider).
export async function findChannel(provider) {
  const channels = await listChannels(provider);
  const connected = channels.find((channel) => channel.status === "connected");
  if (connected) return connected;
  return channels.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")))[0] || null;
}

export async function getChannelById(channelId) {
  const channel = await getDoc(COLLECTIONS.channels, channelId);
  if (!channel) return null;
  if ((channel.workspaceId || WORKSPACE_ID) !== WORKSPACE_ID) return null;
  return channel;
}

export async function getChannelSecrets(channelId) {
  const secret = await getDoc(COLLECTIONS.secrets, channelId);
  if (!secret?.encryptedPayload) {
    throw new MessagingError("Channel credentials are missing. Reconnect the channel.", {
      status: 409,
      code: "CHANNEL_SECRET_MISSING",
    });
  }
  return decryptJson(secret.encryptedPayload);
}

export async function saveChannel(channelId, channel, secrets) {
  const timestamp = nowIso();
  const data = {
    workspaceId: WORKSPACE_ID,
    provider: channel.provider,
    displayName: channel.displayName || "",
    externalAccountId: String(channel.externalAccountId),
    username: channel.username || null,
    status: channel.status || "connected",
    connectedAt: channel.connectedAt || timestamp,
    updatedAt: timestamp,
  };
  if (channel.botTokenValidatedAt) data.botTokenValidatedAt = channel.botTokenValidatedAt;
  if (channel.webhookConfiguredAt) data.webhookConfiguredAt = channel.webhookConfiguredAt;
  // Write the encrypted secret first so the channel document is never marked
  // connected without usable credentials (e.g. if encryption keys are missing).
  if (secrets) {
    await setDoc(COLLECTIONS.secrets, channelId, {
      workspaceId: WORKSPACE_ID,
      provider: channel.provider,
      encryptedPayload: encryptJson(secrets),
      updatedAt: timestamp,
    });
  }
  await setDoc(COLLECTIONS.channels, channelId, data);
  return { id: channelId, ...data };
}

export async function disconnectChannel(channel) {
  const timestamp = nowIso();
  await updateDoc(COLLECTIONS.channels, channel.id, { status: "disconnected", updatedAt: timestamp });
  await deleteDoc(COLLECTIONS.secrets, channel.id);
  return { id: channel.id, provider: channel.provider, status: "disconnected", updatedAt: timestamp };
}

export async function resolveWebhookChannel(provider, channelId) {
  let channel = null;
  if (channelId) {
    channel = await getChannelById(channelId);
    if (channel && channel.provider !== provider) channel = null;
    if (channel && channel.status !== "connected") channel = null;
  }
  if (!channel) channel = await findChannel(provider);
  if (!channel || channel.status !== "connected") {
    throw new MessagingError("No connected channel matches this webhook.", {
      status: 404,
      code: "CHANNEL_NOT_FOUND",
    });
  }
  const secrets = await getChannelSecrets(channel.id);
  return { channel, secrets };
}

/* ------------------------------------------------------------------ */
/* Telegram Business connections                                      */
/* ------------------------------------------------------------------ */

// Business connections are stored separately from the bot channel so the
// portal can distinguish "token validated + webhook configured" from "my
// Telegram Business account is actually connected".
export async function saveBusinessConnection({ provider, channelId, connection }) {
  const id = businessConnectionIdFor(provider, channelId, connection.businessConnectionId);
  const timestamp = nowIso();
  const existing = await getDoc(COLLECTIONS.businessConnections, id);
  const data = {
    workspaceId: WORKSPACE_ID,
    provider,
    channelId,
    businessConnectionId: String(connection.businessConnectionId),
    isEnabled: Boolean(connection.isEnabled),
    user: connection.user || null,
    userChatId: connection.userChatId != null ? String(connection.userChatId) : null,
    rights: connection.rights || {},
    connectedAt: connection.connectedAt || existing?.connectedAt || timestamp,
    lastEventAt: timestamp,
    updatedAt: timestamp,
    disabledAt: connection.isEnabled ? null : timestamp,
  };
  await setDoc(COLLECTIONS.businessConnections, id, data);
  return { id, ...data, created: !existing };
}

export async function getBusinessConnection(channelId, businessConnectionId) {
  if (!channelId || !businessConnectionId) return null;
  const connection = await getDoc(
    COLLECTIONS.businessConnections,
    businessConnectionIdFor("telegram", channelId, businessConnectionId)
  );
  if (!connection) return null;
  if ((connection.workspaceId || WORKSPACE_ID) !== WORKSPACE_ID) return null;
  if (connection.channelId !== channelId) return null;
  return connection;
}

export async function listBusinessConnections(channelId) {
  // Single equality filter only (no composite index needed), workspace and
  // channel checks are applied in code.
  const filters = channelId
    ? [{ field: "channelId", value: channelId }]
    : [{ field: "workspaceId", value: WORKSPACE_ID }];
  const rows = await runQuery(COLLECTIONS.businessConnections, filters);
  return rows
    .filter((row) => (row.workspaceId || WORKSPACE_ID) === WORKSPACE_ID)
    .filter((row) => !channelId || row.channelId === channelId)
    .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
}

// Called when a channel is disconnected or its bot token is replaced: old
// business connections belong to the previous bot and must not stay active.
export async function disableBusinessConnectionsForChannel(channelId, reason = "channel_disconnected") {
  const rows = await listBusinessConnections(channelId);
  const timestamp = nowIso();
  let updated = 0;
  for (const row of rows) {
    if (row.isEnabled === false && row.disabledAt) continue;
    await updateDoc(COLLECTIONS.businessConnections, row.id, {
      isEnabled: false,
      disabledAt: timestamp,
      disabledReason: reason,
      updatedAt: timestamp,
    });
    updated += 1;
  }
  return updated;
}

/* ------------------------------------------------------------------ */
/* Contacts and conversations                                          */
/* ------------------------------------------------------------------ */

export async function upsertContact({ provider, channelId, externalUserId, displayName, username, avatarUrl }) {
  const id = contactIdFor(provider, channelId, externalUserId);
  const timestamp = nowIso();
  const existing = await getDoc(COLLECTIONS.contacts, id);
  if (existing) {
    const patch = { lastSeenAt: timestamp };
    if (displayName && displayName !== existing.displayName) patch.displayName = displayName;
    if (username && username !== existing.username) patch.username = username;
    if (avatarUrl && avatarUrl !== existing.avatarUrl) patch.avatarUrl = avatarUrl;
    await updateDoc(COLLECTIONS.contacts, id, patch);
    return { id, ...existing, ...patch };
  }

  const contact = {
    workspaceId: WORKSPACE_ID,
    provider,
    channelId,
    externalUserId: String(externalUserId),
    displayName: displayName || username || `Customer ${String(externalUserId).slice(-6)}`,
    username: username || null,
    avatarUrl: avatarUrl || null,
    linkedCustomerId: null,
    firstSeenAt: timestamp,
    lastSeenAt: timestamp,
  };
  await setDoc(COLLECTIONS.contacts, id, contact);
  return { id, ...contact };
}

export async function upsertConversation({
  provider,
  channelId,
  externalConversationId,
  contactId,
  businessConnectionId = null,
  conversationKind = "bot",
}) {
  const id = conversationIdFor(provider, channelId, externalConversationId);
  const timestamp = nowIso();
  const existing = await getDoc(COLLECTIONS.conversations, id);
  if (existing) {
    if (businessConnectionId && !existing.businessConnectionId) {
      const patch = { businessConnectionId, conversationKind, updatedAt: timestamp };
      await updateDoc(COLLECTIONS.conversations, id, patch);
      return { conversation: { id, ...existing, ...patch }, created: false };
    }
    return { conversation: { id, ...existing }, created: false };
  }

  const conversation = {
    workspaceId: WORKSPACE_ID,
    provider,
    channelId,
    externalConversationId: String(externalConversationId),
    contactId,
    conversationKind,
    businessConnectionId: businessConnectionId || null,
    lastMessage: "",
    lastMessageAt: timestamp,
    lastMessageDirection: "",
    lastInboundAt: null,
    businessReplyEligibleUntil: null,
    unreadCount: 0,
    status: "open",
    category: "New Inquiry",
    notes: "",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  await setDoc(COLLECTIONS.conversations, id, conversation);
  return { conversation: { id, ...conversation }, created: true };
}

function messagePreview(message) {
  if (message.deleted === true || message.contentType === "deleted") return "[Message deleted]";
  const text = String(message.text || "").trim();
  if (text) return text.slice(0, 300);
  const contentType = message.contentType || "text";
  if (contentType === "image") return "[Image]";
  if (contentType === "document") return "[Document]";
  if (contentType === "sticker") return "[Sticker]";
  if (contentType === "audio" || contentType === "voice") return "[Audio]";
  if (contentType === "video") return "[Video]";
  return "[Attachment]";
}

// Stores an incoming provider message exactly once (deterministic document id)
// and updates the conversation preview/unread counter. Business messages carry
// the business_connection_id so replies can be sent on behalf of the connected
// Telegram account instead of the bot.
export async function saveIncomingMessage({
  conversation,
  provider,
  normalized,
  direction = "incoming",
  countUnread = true,
}) {
  const id = incomingMessageIdFor(conversation.id, normalized.externalMessageId);
  const timestamp = nowIso();
  const businessConnectionId =
    normalized.businessConnectionId || conversation.businessConnectionId || null;
  const isOutgoingEcho = direction === "outgoing";
  const message = {
    workspaceId: WORKSPACE_ID,
    conversationId: conversation.id,
    provider,
    externalMessageId: String(normalized.externalMessageId),
    direction: isOutgoingEcho ? "outgoing" : "incoming",
    businessConnectionId,
    contentType: normalized.contentType || "text",
    text: normalized.text || "",
    attachments: normalized.attachments || [],
    status: isOutgoingEcho ? "sent" : "received",
    edited: false,
    deleted: false,
    platformTimestamp: normalized.platformTimestamp || timestamp,
    createdAt: timestamp,
    automated: false,
  };
  const result = await createDocIfAbsent(COLLECTIONS.messages, id, message);
  if (!result.created) return { message: { id, ...result.doc }, created: false };

  const latest = (await getDoc(COLLECTIONS.conversations, conversation.id)) || conversation;
  const patch = {
    lastMessage: messagePreview(message),
    lastMessageAt: message.platformTimestamp,
    lastMessageDirection: message.direction,
    updatedAt: timestamp,
  };
  if (!isOutgoingEcho) {
    patch.unreadCount = countUnread ? Number(latest.unreadCount || 0) + 1 : Number(latest.unreadCount || 0);
    if (businessConnectionId) {
      patch.lastInboundAt = message.platformTimestamp;
      patch.businessReplyEligibleUntil =
        businessReplyEligibleUntil(message.platformTimestamp) || businessReplyEligibleUntil(timestamp);
    }
  }
  await updateDoc(COLLECTIONS.conversations, conversation.id, patch);
  return { message: { id, ...message }, created: true };
}

export async function findMessageByExternalId(conversationId, externalMessageId) {
  const rows = await runQuery(COLLECTIONS.messages, [
    { field: "conversationId", value: conversationId },
  ]);
  return rows.find((row) => String(row.externalMessageId) === String(externalMessageId)) || null;
}

// Applies edited_message / edited_business_message updates to the stored
// content. Unknown messages are stored once so the inbox reflects the latest
// visible content.
export async function updateMessageFromEdit({ conversation, provider, normalized, direction = "incoming" }) {
  const rows = await runQuery(COLLECTIONS.messages, [
    { field: "conversationId", value: conversation.id },
  ]);
  const existing = rows.find(
    (row) => String(row.externalMessageId) === String(normalized.externalMessageId)
  );
  if (!existing) {
    const saved = await saveIncomingMessage({
      conversation,
      provider,
      normalized,
      direction,
      countUnread: false,
    });
    return { message: saved.message, updated: false, created: saved.created };
  }
  const timestamp = nowIso();
  const patch = {
    text: normalized.text || "",
    attachments: normalized.attachments || [],
    contentType: normalized.contentType || "text",
    edited: true,
    editedAt: normalized.editTimestamp || timestamp,
    deleted: false,
    deletedAt: null,
    updatedAt: timestamp,
  };
  await updateDoc(COLLECTIONS.messages, existing.id, patch);
  await refreshConversationPreview(conversation.id);
  return { message: { ...existing, ...patch }, updated: true, created: false };
}

// Handles deleted_business_messages: keeps the message records for the
// conversation timeline but removes visible content and attachments.
export async function markMessagesDeleted({ conversation, externalMessageIds }) {
  const ids = new Set((externalMessageIds || []).map(String));
  if (!ids.size) return { deletedCount: 0 };
  const rows = await runQuery(COLLECTIONS.messages, [
    { field: "conversationId", value: conversation.id },
  ]);
  const timestamp = nowIso();
  let deletedCount = 0;
  for (const row of rows) {
    if (!ids.has(String(row.externalMessageId))) continue;
    if (row.deleted === true) continue;
    await updateDoc(COLLECTIONS.messages, row.id, {
      deleted: true,
      deletedAt: timestamp,
      text: "",
      attachments: [],
      contentType: "deleted",
      status: "deleted",
      updatedAt: timestamp,
    });
    deletedCount += 1;
  }
  if (deletedCount > 0) await refreshConversationPreview(conversation.id);
  return { deletedCount };
}

// Recomputes the conversation preview from the remaining messages, skipping
// failed sends and showing deleted messages as placeholders.
export async function refreshConversationPreview(conversationId) {
  const rows = await runQuery(COLLECTIONS.messages, [
    { field: "conversationId", value: conversationId },
  ]);
  const sorted = rows
    .filter((row) => row.status !== "failed")
    .sort((a, b) => {
      const left = Date.parse(a.platformTimestamp || a.createdAt || "") || 0;
      const right = Date.parse(b.platformTimestamp || b.createdAt || "") || 0;
      if (left !== right) return left - right;
      return (Date.parse(a.createdAt || "") || 0) - (Date.parse(b.createdAt || "") || 0);
    });
  const latest = sorted[sorted.length - 1];
  if (!latest) return;
  await updateDoc(COLLECTIONS.conversations, conversationId, {
    lastMessage: messagePreview(latest),
    lastMessageAt: latest.platformTimestamp || latest.createdAt,
    lastMessageDirection: latest.direction,
    updatedAt: nowIso(),
  });
}

export async function saveOutgoingMessage({
  conversation,
  provider,
  externalMessageId,
  contentType,
  text,
  attachments,
  status,
  errorCode = null,
  automated = false,
}) {
  const id = newDocId("ms");
  const timestamp = nowIso();
  const message = {
    workspaceId: WORKSPACE_ID,
    conversationId: conversation.id,
    provider,
    externalMessageId: externalMessageId != null ? String(externalMessageId) : null,
    direction: "outgoing",
    businessConnectionId: conversation.businessConnectionId || null,
    contentType: contentType || "text",
    text: text || "",
    attachments: attachments || [],
    status,
    errorCode,
    edited: false,
    deleted: false,
    platformTimestamp: timestamp,
    createdAt: timestamp,
    automated,
  };
  await setDoc(COLLECTIONS.messages, id, message);
  if (status === "sent" || status === "delivered") {
    await updateDoc(COLLECTIONS.conversations, conversation.id, {
      lastMessage: messagePreview(message),
      lastMessageAt: timestamp,
      lastMessageDirection: "outgoing",
      updatedAt: timestamp,
    });
  }
  return { id, ...message };
}

/* ------------------------------------------------------------------ */
/* Webhook event deduplication                                         */
/* ------------------------------------------------------------------ */

// Returns `{ duplicate: boolean, event }`. A failed previous attempt may be
// retried safely; processing/processed events are treated as duplicates.
export async function claimWebhookEvent(provider, externalEventId) {
  const id = webhookEventIdFor(provider, externalEventId);
  const timestamp = nowIso();
  const result = await createDocIfAbsent(COLLECTIONS.webhookEvents, id, {
    workspaceId: WORKSPACE_ID,
    provider,
    externalEventId: String(externalEventId),
    processingStatus: "processing",
    receivedAt: timestamp,
    processedAt: null,
    errorCode: null,
  });
  if (result.created) {
    return { duplicate: false, event: { id, ...result.doc } };
  }
  const existing = result.doc || (await getDoc(COLLECTIONS.webhookEvents, id));
  if (!existing) {
    // The document existed at write time but could not be read; fail closed.
    return { duplicate: true, inProgress: true, event: null };
  }
  const staleProcessing =
    existing.processingStatus === "processing" &&
    existing.receivedAt &&
    Date.now() - Date.parse(existing.receivedAt) > 5 * 60 * 1000;
  if (existing.processingStatus === "failed" || staleProcessing) {
    await updateDoc(COLLECTIONS.webhookEvents, id, {
      processingStatus: "processing",
      errorCode: null,
      receivedAt: timestamp,
    });
    return { duplicate: false, event: { id, ...existing, processingStatus: "processing" } };
  }
  // A concurrent delivery is still being processed: tell the provider to retry
  // rather than acknowledging before persistence completes.
  return {
    duplicate: true,
    inProgress: existing.processingStatus === "processing",
    event: { id, ...existing },
  };
}

export async function finishWebhookEvent(id, processingStatus, errorCode = null) {
  await updateDoc(COLLECTIONS.webhookEvents, id, {
    processingStatus,
    processedAt: nowIso(),
    errorCode,
  });
}

/* ------------------------------------------------------------------ */
/* Settings, logs and collections                                      */
/* ------------------------------------------------------------------ */

export const DEFAULT_SETTINGS = {
  workspaceId: WORKSPACE_ID,
  policies: "",
  businessHours: {
    enabled: false,
    start: "09:00",
    end: "18:00",
    timezone: "UTC",
  },
  automation: {
    enabled: false,
    welcomeEnabled: false,
    welcomeMessage: "",
    businessHoursMessage: "",
    faqAutoReplyEnabled: false,
    handoverMessage: "",
  },
};

export async function getMessagingSettings() {
  const stored = await getDoc(COLLECTIONS.settings, SETTINGS_DOC_ID);
  if (!stored) return { ...DEFAULT_SETTINGS };
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    businessHours: { ...DEFAULT_SETTINGS.businessHours, ...(stored.businessHours || {}) },
    automation: { ...DEFAULT_SETTINGS.automation, ...(stored.automation || {}) },
  };
}

export async function logAiEvent({
  type,
  conversationId = null,
  provider = null,
  model = null,
  adminUid = null,
  output = "",
  sentAutomatically = false,
}) {
  try {
    const id = newDocId("ailog");
    await setDoc(COLLECTIONS.aiLogs, id, {
      workspaceId: WORKSPACE_ID,
      type,
      conversationId,
      provider,
      model,
      adminUid,
      outputPreview: String(output || "").slice(0, 300),
      sentAutomatically: Boolean(sentAutomatically),
      createdAt: nowIso(),
    });
  } catch {
    // Logging must never block an operator action or webhook acknowledgement.
  }
}

export function createConversationDocId() {
  return newDocId("cv");
}
