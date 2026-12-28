// Composition root for messaging automation: wires pure domain/application
// rules to the messaging store and provider adapters used during webhook
// ingestion. Pure helpers are re-exported for compatibility with existing
// imports/tests.

import { COLLECTIONS, WORKSPACE_ID } from "./constants.js";
import { runQuery } from "./firestore.js";
import { getMessagingSettings, logAiEvent, saveOutgoingMessage } from "./store.js";
import { createRunAutomation } from "./application/runAutomation.js";

export {
  MANUAL_ONLY_SOURCE_KEYS,
  SETUP_FAQ_SOURCE_KEY,
  containsMyanmar,
  faqAnswerForText,
  faqKeywords,
  isManualOnlyFaq,
  matchFaq,
} from "./domain/faq.js";
export { chooseAutomatedReply } from "./application/faqAutomation.js";

async function loadEnabledFaqs() {
  const faqs = await runQuery(COLLECTIONS.faqs, [
    { field: "workspaceId", value: WORKSPACE_ID },
  ]);
  return faqs.filter((faq) => faq.enabled !== false);
}

export const runAutomation = createRunAutomation({
  getMessagingSettings,
  loadEnabledFaqs,
  logAiEvent,
  saveOutgoingMessage,
});
