// OpenAI-compatible AI provider adapter. Credentials stay in Vercel
// Environment Variables and never reach the browser.

import { AiNotConfiguredError, AiProviderError } from "../errors.js";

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
