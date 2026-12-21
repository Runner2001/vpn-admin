// Provider-independent AI service interface (OpenAI-compatible chat completions).
// Credentials stay in Vercel Environment Variables; the browser only receives
// generated draft text after an authenticated operator request.

import { AiNotConfiguredError, AiProviderError } from "./errors.js";

const DEFAULT_BASE_URL = "https://api.openai.com/v1";
const DEFAULT_MODEL = "gpt-4o-mini";
const REQUEST_TIMEOUT_MS = 25000;

function aiConfig() {
  const apiKey = String(process.env.AI_API_KEY || "").trim();
  const baseUrl = String(process.env.AI_BASE_URL || DEFAULT_BASE_URL).trim().replace(/\/+$/, "");
  const model = String(process.env.AI_MODEL || DEFAULT_MODEL).trim();
  return { apiKey, baseUrl, model, configured: Boolean(apiKey) };
}

export function getAiStatus() {
  const { configured, model, baseUrl } = aiConfig();
  let provider = "OpenAI-compatible";
  try {
    provider = new URL(baseUrl).host;
  } catch {
    // Keep generic label if the configured URL is malformed.
  }
  return { configured, model: configured ? model : null, provider };
}

export async function generateChatCompletion({ messages, maxTokens = 450, temperature = 0.3 }) {
  const { apiKey, baseUrl, model, configured } = aiConfig();
  if (!configured) throw new AiNotConfiguredError();

  let response;
  try {
    response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: maxTokens,
        temperature,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    throw new AiProviderError(
      timedOut ? "The AI provider did not respond in time." : "Could not reach the AI provider."
    );
  }

  if (!response.ok) {
    throw new AiProviderError(`The AI provider rejected the request (HTTP ${response.status}).`);
  }
  const body = await response.json().catch(() => null);
  const text = body?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) {
    throw new AiProviderError("The AI provider returned an empty response.");
  }
  return { text: text.trim(), model };
}

function formatPlans(plans) {
  if (!plans.length) return "No plans are configured. Do not invent plans or prices.";
  return plans
    .map((plan) => {
      const dataLimit =
        Number(plan.dataLimit || 0) > 0 ? `${plan.dataLimit} GB` : "Unlimited data";
      return `- ${plan.name}: ${Number(plan.price).toLocaleString()} MMK, ${plan.duration} days, ${dataLimit}`;
    })
    .join("\n");
}

function formatFaqs(faqs) {
  const enabled = faqs.filter((faq) => faq.enabled !== false);
  if (!enabled.length) return "No approved FAQs are configured.";
  return enabled
    .map((faq) => `Q: ${faq.question}\nA: ${faq.answer}`)
    .join("\n\n");
}

function formatHistory(messages) {
  const recent = messages.slice(-20);
  if (!recent.length) return "(no previous messages)";
  return recent
    .map((message) => {
      const who = message.direction === "outgoing" ? "Operator" : "Customer";
      const text = String(message.text || "").trim();
      const attachments = Array.isArray(message.attachments) && message.attachments.length
        ? ` [${message.attachments.map((a) => a.type || "attachment").join(", ")} attachment]`
        : "";
      return `${who}: ${text || "(no text)"}${attachments}`;
    })
    .join("\n");
}

const SAFETY_RULES =
  "You assist an operator of a VPN business that sells Outline VPN subscriptions. " +
  "Use ONLY the verified business information supplied in this prompt. " +
  "Never invent prices, plans, discounts, payment confirmations, policies, server details, or availability. " +
  "If the answer is not in the supplied information, write a short reply saying you will check and ask the operator to confirm before sending. " +
  "Never reveal VPN access keys, ss:// links, passwords, tokens, credentials, internal notes, or private customer data. " +
  "Never claim a payment has been confirmed. " +
  "The operator will review and edit your draft before sending; do not claim the message was sent.";

export function buildSuggestReplyMessages({ contact, conversation, messages, faqs, plans, settings }) {
  const customerLabel = contact?.displayName || "Customer";
  const username = contact?.username ? ` (@${contact.username})` : "";
  const system = `${SAFETY_RULES}\n\nWrite a concise, friendly draft reply to the customer's latest message. Reply in the customer's language when it is clear. Return only the reply text.`;
  const user = [
    `Customer: ${customerLabel}${username}`,
    `Conversation category: ${conversation?.category || "Unspecified"}`,
    "",
    "Verified VPN plans:",
    formatPlans(plans),
    "",
    "Approved FAQs:",
    formatFaqs(faqs),
    "",
    "Approved business policies:",
    String(settings?.policies || "").trim() || "No additional policies are configured.",
    "",
    "Recent conversation:",
    formatHistory(messages),
  ].join("\n");
  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

export function buildSummaryMessages({ contact, conversation, messages, settings }) {
  const customerLabel = contact?.displayName || "Customer";
  const system =
    "You summarize customer support conversations for a VPN business operator. " +
    "Use only facts present in the conversation. Do not invent details, prices, payment confirmation, or policies. " +
    "Never include VPN access keys, ss:// links, credentials, or secrets. " +
    "Return a short plain-text summary covering: customer intent, key details, current status, and recommended next action.";
  const user = [
    `Customer: ${customerLabel}`,
    `Provider: ${conversation?.provider || "unknown"}`,
    `Status: ${conversation?.status || "open"}`,
    `Category: ${conversation?.category || "Unspecified"}`,
    `Internal notes: ${conversation?.notes || "none"}`,
    "",
    "Business policies (context only):",
    String(settings?.policies || "").trim() || "None configured.",
    "",
    "Conversation:",
    formatHistory(messages),
  ].join("\n");
  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}
