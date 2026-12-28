// Compatibility facade for backend AI helpers. Canonical implementations live
// in domain (safety/redaction), application (prompts/parsing), and
// infrastructure (provider client).

export {
  FAQ_BUSINESS_FACTS,
  FAQ_CATEGORY_HINTS,
  MANUAL_ONLY_PATTERN,
  SAFETY_RULES,
  redactSecrets,
} from "./domain/aiSafety.js";
export {
  buildFaqDraftMessages,
  buildSuggestReplyMessages,
  buildSummaryMessages,
  parseFaqDraftResponse,
} from "./application/aiPrompts.js";
export { generateChatCompletion, getAiStatus } from "./infrastructure/aiProvider.js";
