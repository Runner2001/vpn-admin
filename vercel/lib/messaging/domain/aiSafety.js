// AI safety domain rules: secret redaction, confirmed business facts, and
// manual-only classification. These helpers are pure and framework-free.

export function redactSecrets(value) {
  let text = String(value ?? "");
  text = text.replace(
    /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
    "[REDACTED PRIVATE KEY]"
  );
  text = text.replace(
    /\b(?:ss|vless|vmess|trojan|tuic|hysteria2?):\/\/[^\s]+/gi,
    "[REDACTED VPN LINK]"
  );
  text = text.replace(/\b(?:sk|rk)-[A-Za-z0-9_-]{12,}\b/g, "[REDACTED API KEY]");
  text = text.replace(/\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{16,}\b/g, "[REDACTED TOKEN]");
  text = text.replace(
    /\b(password|passwd|pwd|token|api[_-]?key|secret|access[_-]?key|private[_-]?key)\s*[:=]\s*[^\s,;]+/gi,
    "$1=[REDACTED]"
  );
  return text;
}

export const SAFETY_RULES =
  "You assist an operator of a VPN business that sells Outline VPN subscriptions. " +
  "Use ONLY the verified business information supplied in this prompt. " +
  "Never invent prices, plans, discounts, payment confirmations, policies, server details, or availability. " +
  "Never name or recommend a specific VPN application when the supported apps are not confirmed. " +
  "Never invent payment account names, phone numbers, QR codes, payment instructions, support contacts, support hours, or refund policies. " +
  "Never claim a payment has been verified or an account has been delivered based only on a customer's statement or screenshot. " +
  "If the answer is not in the supplied information, write a short reply saying you will check and ask the operator to confirm before sending. " +
  "Never reveal VPN access keys, ss:// links, passwords, tokens, credentials, internal notes, or private customer data. " +
  "Never claim a payment has been confirmed. " +
  "The operator will review and edit your draft before sending; do not claim the message was sent.";

export const FAQ_CATEGORY_HINTS = [
  "General",
  "VPN Plans and Pricing",
  "How to Purchase",
  "Supported Devices",
  "Installation Instructions",
  "Payment Methods",
  "Subscription Renewal",
  "Connection Troubleshooting",
];

export const FAQ_BUSINESS_FACTS = [
  "Business: VPN subscription service",
  "Languages: English and Myanmar",
  "Normal package: 3,500 MMK, 50GB, 30 days, server Singapore",
  "Special package: 6,000 MMK, 100GB, 30 days; server location is NOT confirmed",
  "Payment methods: KBZPay and WavePay",
  "Account delivery: intended to be automatic only after successful trusted payment verification and successful account provisioning",
  "Supported VPN applications: NOT confirmed",
];

export const MANUAL_ONLY_PATTERN =
  /(verified|verification|delivered|delivery|provision|checkout|completed|refund|payment (?:has been|is)|အတည်ပြု|ပေးပို့|ပြီးဆုံး|အောင်မြင်|ငွေပြန်အမ်း)/i;
