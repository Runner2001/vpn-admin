import { logSafe, readJsonBody, sendError } from "../../../lib/messaging/http.js";
import { getAdapter } from "../../../lib/messaging/adapters/index.js";
import { COLLECTIONS, WORKSPACE_ID } from "../../../lib/messaging/constants.js";
import { getDoc } from "../../../lib/messaging/firestore.js";
import {
  claimWebhookEvent,
  conversationIdFor,
  findMessageByExternalId,
  finishWebhookEvent,
  getBusinessConnection,
  markMessagesDeleted,
  resolveWebhookChannel,
  saveBusinessConnection,
  saveIncomingMessage,
  updateMessageFromEdit,
  upsertContact,
  upsertConversation,
} from "../../../lib/messaging/store.js";
import { runAutomation } from "../../../lib/messaging/automation.js";

// POST /api/messaging/webhooks/telegram?channelId=...
// Public endpoint verified with Telegram's X-Telegram-Bot-Api-Secret-Token.
// All critical persistence completes before returning 200; failures return 500
// so Telegram retries, with event-level deduplication preventing duplicates.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  let claimedEvent = null;
  try {
    const channelId = String(req.query.channelId || "").trim();
    const { channel, secrets } = await resolveWebhookChannel("telegram", channelId);
    const adapter = getAdapter("telegram");
    adapter.verifyWebhook(req, secrets);

    const payload = readJsonBody(req);
    const normalized = adapter.normalizeWebhook(payload);

    const claim = await claimWebhookEvent("telegram", normalized.externalEventId);
    if (claim.duplicate) {
      if (claim.inProgress) {
        return res.status(503).json({ ok: false, code: "WEBHOOK_IN_PROGRESS", retry: true });
      }
      return res.status(200).json({ ok: true, duplicate: true });
    }
    claimedEvent = claim.event;

    // 1. Business connection lifecycle events (enabled / updated / disabled).
    for (const connection of normalized.connectionEvents || []) {
      await saveBusinessConnection({
        provider: "telegram",
        channelId: channel.id,
        connection,
      });
    }

    // 2. Deleted business messages: remove visible content and attachments but
    // keep the conversation and customer identity intact.
    for (const deletion of normalized.deletions || []) {
      const conversation = await getDoc(
        COLLECTIONS.conversations,
        conversationIdFor("telegram", channel.id, deletion.externalConversationId)
      );
      if (!conversation || (conversation.workspaceId || WORKSPACE_ID) !== WORKSPACE_ID) continue;
      await markMessagesDeleted({
        conversation,
        externalMessageIds: deletion.externalMessageIds,
      });
    }

    // 3. Incoming and edited messages (ordinary bot chats and business chats).
    for (const event of normalized.events) {
      let businessConnection = null;
      if (event.businessConnectionId) {
        businessConnection = await getBusinessConnection(channel.id, event.businessConnectionId);
        if (!businessConnection) {
          // The bot may have been connected in Telegram Business before the
          // webhook was configured, so send business_connection was missed.
          // Fetch and store the connection once from Telegram.
          try {
            const fetched = await adapter.fetchBusinessConnection({
              botToken: secrets.botToken,
              businessConnectionId: event.businessConnectionId,
            });
            await saveBusinessConnection({
              provider: "telegram",
              channelId: channel.id,
              connection: fetched,
            });
            businessConnection = await getBusinessConnection(channel.id, event.businessConnectionId);
          } catch (fetchError) {
            logSafe("Telegram business connection fetch", fetchError);
          }
        }
      }

      const contact = await upsertContact({
        provider: "telegram",
        channelId: channel.id,
        externalUserId: event.externalUserId,
        displayName: event.contact?.displayName,
        username: event.contact?.username,
        avatarUrl: event.contact?.avatarUrl,
      });
      const { conversation, created } = await upsertConversation({
        provider: "telegram",
        channelId: channel.id,
        externalConversationId: event.externalConversationId,
        contactId: contact.id,
        businessConnectionId: event.businessConnectionId || null,
        conversationKind: event.businessConnectionId ? "business" : "bot",
      });

      // Messages the business account owner sends from the Telegram app arrive
      // as business_message with from = owner. Store them as outgoing without
      // counting unread or triggering automation.
      const isOwnerEcho =
        Boolean(businessConnection?.user?.id) &&
        event.senderExternalId === businessConnection.user.id;

      if (event.edited) {
        await updateMessageFromEdit({
          conversation,
          provider: "telegram",
          normalized: event,
          direction: isOwnerEcho ? "outgoing" : "incoming",
        });
        continue;
      }

      if (isOwnerEcho) {
        const existing = await findMessageByExternalId(conversation.id, event.externalMessageId);
        if (existing) continue; // Echo of a portal send, already stored.
      }

      const saved = await saveIncomingMessage({
        conversation,
        provider: "telegram",
        normalized: event,
        direction: isOwnerEcho ? "outgoing" : "incoming",
      });
      if (saved.created && !isOwnerEcho) {
        await runAutomation({
          provider: "telegram",
          adapter,
          channel,
          secrets,
          conversation,
          contact,
          normalized: event,
          isNewConversation: created,
          businessConnection,
        });
      }
    }

    await finishWebhookEvent(claimedEvent.id, "processed", null);
    return res.status(200).json({ ok: true });
  } catch (error) {
    if (claimedEvent?.id) {
      try {
        await finishWebhookEvent(
          claimedEvent.id,
          "failed",
          error && typeof error === "object" && "code" in error ? String(error.code) : "PROCESSING_FAILED"
        );
      } catch (finishError) {
        logSafe("Telegram webhook failure recording", finishError);
      }
    }
    logSafe("Telegram webhook", error);
    // Avoid leaking provider details or secrets to the public webhook caller.
    const status = error && typeof error === "object" && "status" in error ? Number(error.status) : 500;
    if (status === 401 || status === 404) {
      return sendError(res, error);
    }
    return res.status(500).json({ error: "Webhook processing failed.", code: "WEBHOOK_PROCESSING_FAILED" });
  }
}
