import {
  handleOptions,
  json,
  methodNotAllowed,
  readJsonBody,
  sendError,
} from "../../../lib/messaging/http.js";
import { requireAdmin } from "../../../lib/messaging/firebaseAuth.js";
import { COLLECTIONS, WORKSPACE_ID } from "../../../lib/messaging/constants.js";
import { MessagingError } from "../../../lib/messaging/errors.js";
import { getDoc, listCollection, runQuery } from "../../../lib/messaging/firestore.js";
import { buildSuggestReplyMessages } from "../../../lib/messaging/application/aiPrompts.js";
import { generateChatCompletion } from "../../../lib/messaging/infrastructure/aiProvider.js";
import { getMessagingSettings, logAiEvent } from "../../../lib/messaging/store.js";

function sortMessages(messages) {
  return messages.sort((a, b) => {
    const left = Date.parse(a.platformTimestamp || a.createdAt || 0) || 0;
    const right = Date.parse(b.platformTimestamp || b.createdAt || 0) || 0;
    return left - right || Date.parse(a.createdAt || 0) - Date.parse(b.createdAt || 0);
  });
}

// POST /api/messaging/ai/suggest-reply { conversationId }
// Generates an editable draft only; never sends automatically.
export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);

  try {
    const admin = await requireAdmin(req);
    const body = readJsonBody(req);
    const conversationId = String(body.conversationId || "").trim();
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
    const [contact, messages, faqs, plans, settings] = await Promise.all([
      conversation.contactId ? getDoc(COLLECTIONS.contacts, conversation.contactId) : null,
      runQuery(COLLECTIONS.messages, [{ field: "conversationId", value: conversationId }]).then(
        (rows) => rows.filter((row) => (row.workspaceId || WORKSPACE_ID) === WORKSPACE_ID)
      ),
      runQuery(COLLECTIONS.faqs, [{ field: "workspaceId", value: WORKSPACE_ID }]),
      listCollection("plans"),
      getMessagingSettings(),
    ]);

    const promptMessages = buildSuggestReplyMessages({
      contact,
      conversation,
      messages: sortMessages(messages).slice(-30),
      faqs,
      plans,
      settings,
    });
    const result = await generateChatCompletion({
      messages: promptMessages,
      maxTokens: 500,
      temperature: 0.3,
    });

    await logAiEvent({
      type: "suggestion",
      conversationId,
      provider: conversation.provider,
      model: result.model,
      adminUid: admin.uid,
      output: result.text,
      sentAutomatically: false,
    });

    return json(res, 200, { suggestion: result.text, model: result.model });
  } catch (error) {
    return sendError(res, error);
  }
}
