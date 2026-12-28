// Authenticated client for the Vercel messaging API. Firebase ID tokens are
// attached per request; platform credentials never reach the browser.

import { auth } from "../../lib/firebase";
import type { MessagingApiPort } from "../../application/messaging/ports";
import type { FaqDraftRequest, FaqDraftResult } from "../../domain/faq/entities";
import type {
  AiStatus,
  BusinessConnection,
  ChannelsResponse,
  ChannelCapability,
  MessageChannel,
  MessageRecord,
  MessagingProvider,
  SendMessagePayload,
} from "../../domain/messaging/entities";

export const MESSAGING_API_URL = String(import.meta.env.VITE_MESSAGING_API_URL || "")
  .trim()
  .replace(/\/+$/, "");

export const isMessagingApiConfigured = Boolean(MESSAGING_API_URL);

export class MessagingApiError extends Error {
  status: number;
  code: string;
  details?: Record<string, unknown>;

  constructor(message: string, status: number, code = "REQUEST_FAILED", details?: Record<string, unknown>) {
    super(message);
    this.name = "MessagingApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function apiRequest<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  if (!MESSAGING_API_URL) {
    throw new MessagingApiError(
      "Messaging API is not configured. Set VITE_MESSAGING_API_URL to your Vercel deployment URL.",
      503,
      "MESSAGING_API_NOT_CONFIGURED"
    );
  }
  const user = auth.currentUser;
  if (!user) {
    throw new MessagingApiError("Please sign in again.", 401, "AUTH_REQUIRED");
  }
  const token = await user.getIdToken();
  let response: Response;
  try {
    response = await fetch(`${MESSAGING_API_URL}${path}`, {
      method: init.method || "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: AbortSignal.timeout(30000),
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    throw new MessagingApiError(
      timedOut
        ? "The messaging API did not respond in time."
        : "Could not reach the messaging API. Check your connection and VITE_MESSAGING_API_URL.",
      503,
      timedOut ? "API_TIMEOUT" : "API_UNREACHABLE"
    );
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      body && typeof body.error === "string" ? body.error : `Request failed (HTTP ${response.status}).`;
    const code = body && typeof body.code === "string" ? body.code : `HTTP_${response.status}`;
    throw new MessagingApiError(message, response.status, code, body?.details);
  }
  return body as T;
}

export const httpMessagingApi: MessagingApiPort = {
  getChannels(): Promise<ChannelsResponse> {
    return apiRequest<ChannelsResponse>("/api/messaging/channels");
  },

  getProviderStatus(provider: MessagingProvider): Promise<{
    provider: MessagingProvider;
    capability: ChannelCapability;
    channel: MessageChannel | null;
    businessConnections?: BusinessConnection[];
  }> {
    return apiRequest(`/api/messaging/channels/${provider}`);
  },

  connectTelegram(botToken: string): Promise<{ channel: MessageChannel; webhookUrl: string }> {
    return apiRequest("/api/messaging/channels/telegram", {
      method: "POST",
      body: { botToken },
    });
  },

  disconnectProvider(provider: MessagingProvider): Promise<{ channel: MessageChannel }> {
    return apiRequest(`/api/messaging/channels/${provider}`, { method: "DELETE" });
  },

  refreshBusinessConnections(provider: MessagingProvider = "telegram"): Promise<{
    connections: BusinessConnection[];
    failures: Array<{ businessConnectionId: string; code: string; error: string }>;
  }> {
    return apiRequest("/api/messaging/business-connections/refresh", {
      method: "POST",
      body: { provider },
    });
  },

  sendMessage(
    conversationId: string,
    payload: SendMessagePayload
  ): Promise<{ message: MessageRecord }> {
    return apiRequest(`/api/messaging/conversations/${encodeURIComponent(conversationId)}/messages`, {
      method: "POST",
      body: payload,
    });
  },

  suggestReply(conversationId: string): Promise<{ suggestion: string; model: string }> {
    return apiRequest("/api/messaging/ai/suggest-reply", {
      method: "POST",
      body: { conversationId },
    });
  },

  summarizeConversation(conversationId: string): Promise<{ summary: string; model: string }> {
    return apiRequest("/api/messaging/ai/summarize", {
      method: "POST",
      body: { conversationId },
    });
  },

  // Returns an editable bilingual draft only; never writes to Firestore or sends.
  generateFaqDraft(input: FaqDraftRequest): Promise<FaqDraftResult> {
    return apiRequest("/api/messaging/ai/faq-draft", {
      method: "POST",
      body: input,
    });
  },
};

export function aiStatusLabel(ai: AiStatus | null): string {
  if (!ai) return "Unknown";
  return ai.configured ? `Configured (${ai.provider} · ${ai.model})` : "Not configured";
}
