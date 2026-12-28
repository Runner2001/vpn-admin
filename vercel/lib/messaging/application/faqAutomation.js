// Pure FAQ automation reply selection. Keeps the safety policy: automation is
// opt-in, manual-only FAQs are never auto-sent, and unconfirmed app questions
// route to the setup FAQ or human handover instead of invented app names.

import {
  SETUP_FAQ_SOURCE_KEY,
  containsMyanmar,
  faqAnswerForText,
  isAppGuidanceQuestion,
  matchFaq,
} from "../domain/faq.js";

const ESCALATION_KEYWORDS = [
  "human", "agent", "support", "complain", "refund", "problem", "error", "not work",
  "can't connect", "cannot connect", "doesn't work", "not connecting", "help me",
];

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

export function chooseAutomatedReply({ settings, isNewConversation, text, faqs }) {
  const automation = settings.automation || {};
  if (isNewConversation && automation.welcomeEnabled && String(automation.welcomeMessage || "").trim()) {
    return { kind: "welcome", text: String(automation.welcomeMessage).trim() };
  }

  if (automation.faqAutoReplyEnabled) {
    let faq = matchFaq(text, faqs);
    if (!faq && isAppGuidanceQuestion(text)) {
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
  const asksAboutApps = isAppGuidanceQuestion(text);
  if (automation.handoverMessage && (wantsHuman || asksAboutApps)) {
    return { kind: "handover", text: String(automation.handoverMessage).trim() };
  }
  return null;
}
