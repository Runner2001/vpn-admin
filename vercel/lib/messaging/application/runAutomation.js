// Application orchestration for webhook-triggered basic automation. All
// side-effecting dependencies are injected by the composition root
// (`../automation.js`), keeping this module free of Firestore/HTTP imports.

import { chooseAutomatedReply } from "./faqAutomation.js";

export function createRunAutomation({
  getMessagingSettings,
  loadEnabledFaqs,
  logAiEvent,
  saveOutgoingMessage,
}) {
  // Called during webhook ingestion after the incoming message is persisted.
  // Automation failures are logged and swallowed so the webhook can still be
  // acknowledged without causing duplicate customer messages.
  return async function runAutomation({
    provider,
    adapter,
    channel,
    secrets,
    conversation,
    contact,
    normalized,
    isNewConversation,
    businessConnection = null,
  }) {
    try {
      const settings = await getMessagingSettings();
      if (!settings.automation?.enabled) return null;

      let faqs = [];
      if (settings.automation.faqAutoReplyEnabled) {
        faqs = await loadEnabledFaqs();
      }

      const reply = chooseAutomatedReply({
        settings,
        isNewConversation,
        text: normalized.text,
        faqs,
      });
      if (!reply || !reply.text) return null;

      try {
        const result = await adapter.sendMessage({
          secrets,
          channel,
          conversation,
          contact,
          text: reply.text,
          attachment: null,
          businessConnection,
        });
        const saved = await saveOutgoingMessage({
          conversation,
          provider,
          externalMessageId: result.externalMessageId,
          contentType: "text",
          text: reply.text,
          attachments: [],
          status: result.status || "sent",
          automated: true,
        });
        await logAiEvent({
          type: "automated_reply",
          conversationId: conversation.id,
          provider,
          adminUid: null,
          output: `[${reply.kind}] ${reply.text}`,
          sentAutomatically: true,
        });
        return { kind: reply.kind, message: saved };
      } catch (error) {
        await logAiEvent({
          type: "automation_error",
          conversationId: conversation.id,
          provider,
          adminUid: null,
          output: `${reply.kind}: ${error?.code || error?.name || "send_failed"}`,
          sentAutomatically: false,
        });
        return null;
      }
    } catch (error) {
      await logAiEvent({
        type: "automation_error",
        conversationId: conversation.id,
        provider,
        adminUid: null,
        output: `automation: ${error?.code || error?.name || "failed"}`,
        sentAutomatically: false,
      });
      return null;
    }
  };
}
