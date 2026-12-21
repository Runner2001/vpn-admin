import {
  handleOptions,
  json,
  methodNotAllowed,
  readJsonBody,
  sendError,
} from "../../../../lib/messaging/http.js";
import { requireAdmin } from "../../../../lib/messaging/firebaseAuth.js";
import { getAdapter } from "../../../../lib/messaging/adapters/index.js";
import { COLLECTIONS, WORKSPACE_ID } from "../../../../lib/messaging/constants.js";
import { MessagingError } from "../../../../lib/messaging/errors.js";
import { getDoc, runQuery, updateDoc } from "../../../../lib/messaging/firestore.js";
import {
  getBusinessConnection,
  getChannelById,
  getChannelSecrets,
  nowIso,
  saveOutgoingMessage,
} from "../../../../lib/messaging/store.js";

const MAX_TEXT_LENGTH = 4096;
const MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024;

function sortMessages(messages) {
  return messages.sort((a, b) => {
    const left = Date.parse(a.platformTimestamp || a.createdAt || 0) || 0;
    const right = Date.parse(b.platformTimestamp || b.createdAt || 0) || 0;
    if (left !== right) return left - right;
    return Date.parse(a.createdAt || 0) - Date.parse(b.createdAt || 0);
  });
}

function validateAttachment(raw) {
  if (!raw || typeof raw !== "object") return null;
  const dataBase64 = String(raw.dataBase64 || "").trim();
  if (!dataBase64) {
    throw new MessagingError("Attachment data is empty.", { status: 400, code: "ATTACHMENT_EMPTY" });
  }
  if (!/^[A-Za-z0-9+/=\s]+$/.test(dataBase64)) {
    throw new MessagingError("Attachment encoding is invalid.", {
      status: 400,
      code: "ATTACHMENT_INVALID",
    });
  }
  const buffer = Buffer.from(dataBase64, "base64");
  if (!buffer.length) {
    throw new MessagingError("Attachment data is empty.", { status: 400, code: "ATTACHMENT_EMPTY" });
  }
  if (buffer.length > MAX_ATTACHMENT_BYTES) {
    throw new MessagingError("Attachment is too large. Maximum size is 3 MB.", {
      status: 413,
      code: "ATTACHMENT_TOO_LARGE",
    });
  }
  const fileName = String(raw.fileName || "attachment").trim().slice(0, 200) || "attachment";
  const mimeType = String(raw.mimeType || "application/octet-stream").trim().slice(0, 120) || "application/octet-stream";
  return { fileName, mimeType, dataBase64: dataBase64.replace(/\s+/g, ""), size: buffer.length };
}

// GET  /api/messaging/conversations/:id/messages
// POST /api/messaging/conversations/:id/messages — send reply via provider
export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== "GET" && req.method !== "POST") {
    return methodNotAllowed(res, ["GET", "POST"]);
  }

  try {
    await requireAdmin(req);
    const conversationId = String(req.query.id || "").trim();
    if (!conversationId) {
      throw new MessagingError("Conversation id is required.", {
        status: 400,
        code: "CONVERSATION_ID_REQUIRED",
      });
    }

    const conversation = await getDoc(COLLECTIONS.conversations, conversationId);
    if (!conversation || (conversation.workspaceId || WORKSPACE_ID) !== WORKSPACE_ID) {
      throw new MessagingError("Conversation not found.", {
        status: 404,
        code: "CONVERSATION_NOT_FOUND",
      });
    }

    if (req.method === "GET") {
      const messages = (
        await runQuery(COLLECTIONS.messages, [{ field: "conversationId", value: conversationId }])
      ).filter((message) => (message.workspaceId || WORKSPACE_ID) === WORKSPACE_ID);
      return json(res, 200, { messages: sortMessages(messages) });
    }

    const body = readJsonBody(req);
    const text = String(body.text || "").trim();
    if (text.length > MAX_TEXT_LENGTH) {
      throw new MessagingError(`Message is too long. Maximum length is ${MAX_TEXT_LENGTH} characters.`, {
        status: 400,
        code: "MESSAGE_TOO_LONG",
      });
    }
    const attachment = validateAttachment(body.attachment);
    if (!text && !attachment) {
      throw new MessagingError("Write a message or attach a file first.", {
        status: 400,
        code: "MESSAGE_EMPTY",
      });
    }

    const channel = await getChannelById(conversation.channelId);
    if (!channel || channel.status !== "connected") {
      throw new MessagingError("The channel for this conversation is not connected. Reconnect it in Channels.", {
        status: 409,
        code: "CHANNEL_NOT_CONNECTED",
      });
    }
    const secrets = await getChannelSecrets(channel.id);
    const adapter = getAdapter(conversation.provider);
    const contact = conversation.contactId
      ? await getDoc(COLLECTIONS.contacts, conversation.contactId)
      : null;
    // Business conversations must reply through the connected Telegram
    // account. The adapter fails closed when this record is missing.
    const businessConnection = conversation.businessConnectionId
      ? await getBusinessConnection(channel.id, conversation.businessConnectionId)
      : null;

    try {
      const result = await adapter.sendMessage({
        secrets,
        channel,
        conversation,
        contact,
        text,
        attachment,
        businessConnection,
      });

      const saved = await saveOutgoingMessage({
        conversation,
        provider: conversation.provider,
        externalMessageId: result.externalMessageId,
        contentType: result.contentType || (attachment ? "document" : "text"),
        text,
        attachments: attachment
          ? [
              {
                type: result.contentType === "image" ? "image" : "document",
                fileName: attachment.fileName,
                mimeType: attachment.mimeType,
                fileSize: attachment.size,
              },
            ]
          : [],
        status: result.status || "sent",
        automated: false,
      });
      await updateDoc(COLLECTIONS.conversations, conversation.id, {
        unreadCount: 0,
        updatedAt: nowIso(),
      });
      return json(res, 201, { message: saved });
    } catch (sendError) {
      const code =
        sendError && typeof sendError === "object" && "code" in sendError
          ? String(sendError.code)
          : "SEND_FAILED";
      await saveOutgoingMessage({
        conversation,
        provider: conversation.provider,
        externalMessageId: null,
        contentType: attachment ? "document" : "text",
        text,
        attachments: attachment
          ? [{ type: "document", fileName: attachment.fileName, mimeType: attachment.mimeType, fileSize: attachment.size }]
          : [],
        status: "failed",
        errorCode: code,
        automated: false,
      }).catch(() => {});
      throw sendError;
    }
  } catch (error) {
    return sendError(res, error);
  }
}
