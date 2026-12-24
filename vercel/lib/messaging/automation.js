// Configurable basic automation: welcome message, approved FAQ keyword replies,
// business-hours replies, and human handover. Disabled by default; every
// automated reply is logged and nothing is sent unless the operator enabled it.

import { COLLECTIONS, WORKSPACE_ID } from "./constants.js";
import { runQuery } from "./firestore.js";
import { getMessagingSettings, logAiEvent, saveOutgoingMessage } from "./store.js";

const STOP_WORDS = new Set([
  "what", "when", "where", "which", "with", "your", "have", "does", "this", "that", "from", "about",
  "there", "their", "would", "could", "should", "will", "please", "much", "many", "vpn", "how",
]);

// FAQ 14 (checkout completed) must never be auto-sent from keyword matching;
// it is only safe after trusted payment verification + successful delivery.
export const MANUAL_ONLY_SOURCE_KEYS = new Set(["vpn-starter-14"]);

const MYANMAR_SCRIPT_PATTERN = /[\u1000-\u109F\uAA60-\uAA7F\uA9E0-\uA9FF]/;

export function containsMyanmar(text) {
  return MYANMAR_SCRIPT_PATTERN.test(String(text || ""));
}

const ESCALATION_KEYWORDS = [
  "human", "agent", "support", "complain", "refund", "problem", "error", "not work",
  "can't connect", "cannot connect", "doesn't work", "not connecting", "help me",
];

// Supported VPN applications are not confirmed. Any app-specific question is
// routed to the approved setup FAQ (which tells the customer to contact
// support) or to the human handover message; never invent an app name.
const APP_GUIDANCE_PATTERN =
  /\b(?:app|apps|application|applications|openvpn|wireguard|v2ray(?:ng)?|clash|streisand|shadowrocket|shadowsocks|outline|tunnelbear|nordvpn|expressvpn|surfshark|proton\s?vpn|warp)\b|အပ်ပ်/i;

export const SETUP_FAQ_SOURCE_KEY = "vpn-starter-10";

export function faqKeywords(faq) {
  const explicit = String(faq.keywords || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item.length >= 2);
  if (explicit.length) return explicit;
  const source = [faq.question, faq.questionMy].filter(Boolean).join(" ");
  return source
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 2 && !STOP_WORDS.has(word));
}

export function matchFaq(text, faqs) {
  const haystack = String(text || "").toLowerCase();
  if (!haystack.trim()) return null;
  let best = null;
  let bestScore = 0;
  for (const faq of faqs) {
    if (faq.enabled === false || !faq.answer) continue;
    if (faq.manualOnly === true) continue;
    if (faq.sourceKey && MANUAL_ONLY_SOURCE_KEYS.has(String(faq.sourceKey))) continue;
    const keywords = faqKeywords(faq);
    const matched = keywords.filter((keyword) => haystack.includes(keyword));
    if (matched.length && matched.length > bestScore) {
      best = faq;
      bestScore = matched.length;
    }
  }
  return best;
}

// Reply in Myanmar when the customer wrote in Myanmar script and a Myanmar
// translation exists; otherwise fall back to the English approved answer.
export function faqAnswerForText(faq, text) {
  const answerMy = String(faq.answerMy || "").trim();
  if (containsMyanmar(text) && answerMy) return answerMy;
  return String(faq.answer || "").trim();
}

function timePartsInZone(date, timeZone) {
  try {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: timeZone || "UTC",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const hour = Number(parts.find((p) => p.type === "hour")?.value || 0);
    const minute = Number(parts.find((p) => p.type === "minute")?.value || 0);
    return hour * 60 + minute;
  } catch {
    return date.getUTCHours() * 60 + date.getUTCMinutes();
  }
}

function parseClock(value, fallback) {
  const match = String(value || "").match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return fallback;
  return Number(match[1]) * 60 + Number(match[2]);
}

function isOutsideBusinessHours(businessHours) {
  if (!businessHours?.enabled) return false;
  const current = timePartsInZone(new Date(), businessHours.timezone);
  const start = parseClock(businessHours.start, 9 * 60);
  const end = parseClock(businessHours.end, 18 * 60);
  if (start === end) return false;
  if (start < end) return current < start || current >= end;
  // Overnight range (e.g. 22:00 - 06:00).
  return current < end || current >= start;
}

async function loadEnabledFaqs() {
  const faqs = await runQuery(COLLECTIONS.faqs, [
    { field: "workspaceId", value: WORKSPACE_ID },
  ]);
  return faqs.filter((faq) => faq.enabled !== false);
}

export function chooseAutomatedReply({ settings, isNewConversation, text, faqs }) {
  const automation = settings.automation || {};
  if (isNewConversation && automation.welcomeEnabled && String(automation.welcomeMessage || "").trim()) {
    return { kind: "welcome", text: String(automation.welcomeMessage).trim() };
  }

  if (automation.faqAutoReplyEnabled) {
    let faq = matchFaq(text, faqs);
    if (!faq && APP_GUIDANCE_PATTERN.test(String(text || ""))) {
      faq =
        faqs.find(
          (item) =>
            item.sourceKey === SETUP_FAQ_SOURCE_KEY &&
            item.enabled !== false &&
            item.manualOnly !== true &&
            item.answer
        ) || null;
    }
    if (faq) {
      return {
        kind: "faq",
        text: faqAnswerForText(faq, text),
        faqId: faq.id,
        faqSourceKey: faq.sourceKey || null,
        language: containsMyanmar(text) && faq.answerMy ? "my" : "en",
      };
    }
  }

  if (isNewConversation && isOutsideBusinessHours(settings.businessHours)) {
    const message = String(automation.businessHoursMessage || "").trim();
    if (message) return { kind: "business_hours", text: message };
  }

  const lower = String(text || "").toLowerCase();
  const wantsHuman = ESCALATION_KEYWORDS.some((keyword) => lower.includes(keyword));
  const asksAboutApps = APP_GUIDANCE_PATTERN.test(String(text || ""));
  if (automation.handoverMessage && (wantsHuman || asksAboutApps)) {
    return { kind: "handover", text: String(automation.handoverMessage).trim() };
  }
  return null;
}

// Called during webhook ingestion after the incoming message is persisted.
// Automation failures are logged and swallowed so the webhook can still be
// acknowledged without causing duplicate customer messages.
export async function runAutomation({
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
}
