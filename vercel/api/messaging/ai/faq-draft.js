import {
  handleOptions,
  json,
  methodNotAllowed,
  readJsonBody,
  sendError,
} from "../../../lib/messaging/http.js";
import { requireAdmin } from "../../../lib/messaging/firebaseAuth.js";
import { MessagingError } from "../../../lib/messaging/errors.js";
import {
  buildFaqDraftMessages,
  parseFaqDraftResponse,
} from "../../../lib/messaging/application/aiPrompts.js";
import { generateChatCompletion } from "../../../lib/messaging/infrastructure/aiProvider.js";
import { logAiEvent } from "../../../lib/messaging/store.js";

function clip(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function cleanCurrent(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const current = {
    question: clip(raw.question, 500),
    questionMy: clip(raw.questionMy, 500),
    answer: clip(raw.answer, 4000),
    answerMy: clip(raw.answerMy, 4000),
    keywords: clip(raw.keywords, 600),
  };
  return current.question || current.answer || current.questionMy || current.answerMy ? current : null;
}

// POST /api/messaging/ai/faq-draft
// { topic?, category?, current? } -> { faq, model }
// Generates an editable bilingual FAQ draft only. It never writes to Firestore
// and never sends a message; the admin reviews/edits before saving as disabled.
export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);

  try {
    const admin = await requireAdmin(req);
    const body = readJsonBody(req);
    const topic = clip(body.topic, 500);
    const category = clip(body.category, 120);
    const current = cleanCurrent(body.current);
    if (!topic && !current) {
      throw new MessagingError("Enter a topic or an existing FAQ to refine.", {
        status: 400,
        code: "FAQ_TOPIC_REQUIRED",
      });
    }

    const promptMessages = buildFaqDraftMessages({ topic, category, current });
    const result = await generateChatCompletion({
      messages: promptMessages,
      maxTokens: 1600,
      temperature: 0.2,
    });

    let draft;
    try {
      draft = parseFaqDraftResponse(result.text);
    } catch (error) {
      await logAiEvent({
        type: "faq_draft_error",
        model: result.model,
        adminUid: admin.uid,
        output: error?.code || "AI_INVALID_FAQ_DRAFT",
        sentAutomatically: false,
      });
      throw error;
    }
    if (category && draft.category === "General") {
      // Respect an explicitly selected category when the model fell back to General.
      draft.category = category;
    }

    await logAiEvent({
      type: "faq_draft",
      model: result.model,
      adminUid: admin.uid,
      output: `${draft.category}: ${draft.question}`,
      sentAutomatically: false,
    });

    return json(res, 200, { faq: draft, model: result.model });
  } catch (error) {
    return sendError(res, error);
  }
}
