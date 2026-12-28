// Pure FAQ domain rules for the messaging backend: keyword normalization,
// bilingual answer selection, manual-only protection, and app-guidance
// routing. No Firestore, HTTP, or AI-provider imports belong here.

const STOP_WORDS = new Set([
  "what", "when", "where", "which", "with", "your", "have", "does", "this", "that", "from", "about",
  "there", "their", "would", "could", "should", "will", "please", "much", "many", "vpn", "how",
]);

// FAQ 14 (checkout completed) must never be auto-sent from keyword matching;
// it is only safe after trusted payment verification + successful delivery.
export const MANUAL_ONLY_SOURCE_KEYS = new Set(["vpn-starter-14"]);

export const SETUP_FAQ_SOURCE_KEY = "vpn-starter-10";

const MYANMAR_SCRIPT_PATTERN = /[\u1000-\u109F\uAA60-\uAA7F\uA9E0-\uA9FF]/;

export function containsMyanmar(text) {
  return MYANMAR_SCRIPT_PATTERN.test(String(text || ""));
}

// Supported VPN applications are not confirmed. Any app-specific question is
// routed to the approved setup FAQ (which tells the customer to contact
// support) or to the human handover message; never invent an app name.
export const APP_GUIDANCE_PATTERN =
  /\b(?:app|apps|application|applications|openvpn|wireguard|v2ray(?:ng)?|clash|streisand|shadowrocket|shadowsocks|outline|tunnelbear|nordvpn|expressvpn|surfshark|proton\s?vpn|warp)\b|အပ်ပ်/i;

export function isAppGuidanceQuestion(text) {
  return APP_GUIDANCE_PATTERN.test(String(text || ""));
}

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

export function isManualOnlyFaq(faq) {
  return (
    faq?.manualOnly === true ||
    (Boolean(faq?.sourceKey) && MANUAL_ONLY_SOURCE_KEYS.has(String(faq.sourceKey)))
  );
}
