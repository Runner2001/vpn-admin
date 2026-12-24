// Frontend messaging service:
//  - Authenticated operator calls go to the Vercel messaging API with a
//    Firebase ID token (never platform credentials).
//  - Realtime reads and operator metadata updates use Firestore listeners /
//    rules-protected writes. Platform message sends and AI calls always use
//    the Vercel API.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import {
  dedupeFaqImports,
  faqMatchKeys,
  validateFaqImportDraft,
} from "../data/faqImportUtils";
import type {
  AiStatus,
  BusinessConnection,
  ChannelsResponse,
  ChannelCapability,
  CustomerLinkOption,
  Faq,
  FaqDraftCurrent,
  FaqDraftSuggestion,
  LinkedCustomerDetail,
  MessageChannel,
  MessageContact,
  MessageConversation,
  MessageRecord,
  MessagingProvider,
  MessagingSettings,
  QuickReply,
  SendMessagePayload,
} from "../types/messaging";

export const MESSAGING_WORKSPACE_ID = "default";

export const MESSAGING_API_URL = String(import.meta.env.VITE_MESSAGING_API_URL || "")
  .trim()
  .replace(/\/+$/, "");

export const isMessagingApiConfigured = Boolean(MESSAGING_API_URL);

export const CONVERSATION_CATEGORIES = [
  "New Inquiry",
  "Pricing Inquiry",
  "Purchase Inquiry",
  "Payment",
  "Renewal",
  "Technical Support",
  "General Question",
];

export const QUICK_REPLY_CATEGORIES = [
  "VPN Pricing",
  "How to Purchase",
  "Supported Devices",
  "Installation Instructions",
  "Payment Methods",
  "Subscription Renewal",
  "Connection Troubleshooting",
];

export const PROVIDER_LABELS: Record<MessagingProvider, string> = {
  telegram: "Telegram",
  messenger: "Facebook Messenger",
  tiktok: "TikTok",
};

export const DEFAULT_MESSAGING_SETTINGS: MessagingSettings = {
  workspaceId: MESSAGING_WORKSPACE_ID,
  policies: "",
  businessHours: { enabled: false, start: "09:00", end: "18:00", timezone: "UTC" },
  automation: {
    enabled: false,
    welcomeEnabled: false,
    welcomeMessage: "",
    businessHoursMessage: "",
    faqAutoReplyEnabled: false,
    handoverMessage: "",
  },
};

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

const nowIso = () => new Date().toISOString();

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

/* ------------------------------------------------------------------ */
/* Vercel messaging API                                                */
/* ------------------------------------------------------------------ */

export const messagingApi = {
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
  generateFaqDraft(input: {
    topic?: string;
    category?: string;
    current?: FaqDraftCurrent;
  }): Promise<{ faq: FaqDraftSuggestion; model: string }> {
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

/* ------------------------------------------------------------------ */
/* Firestore realtime listeners                                        */
/* ------------------------------------------------------------------ */

function sortMessages(list: MessageRecord[]): MessageRecord[] {
  return list.sort((a, b) => {
    const left = Date.parse(a.platformTimestamp || a.createdAt || "") || 0;
    const right = Date.parse(b.platformTimestamp || b.createdAt || "") || 0;
    if (left !== right) return left - right;
    return (Date.parse(a.createdAt || "") || 0) - (Date.parse(b.createdAt || "") || 0);
  });
}

export function subscribeConversations(
  onData: (conversations: MessageConversation[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    query(collection(db, "messageConversations"), where("workspaceId", "==", MESSAGING_WORKSPACE_ID)),
    (snapshot) => {
      const rows = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as MessageConversation);
      rows.sort((a, b) => (Date.parse(b.lastMessageAt || b.updatedAt || "") || 0) - (Date.parse(a.lastMessageAt || a.updatedAt || "") || 0));
      onData(rows);
    },
    (error) => onError(error)
  );
}

export function subscribeContacts(
  onData: (contacts: MessageContact[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    query(collection(db, "messageContacts"), where("workspaceId", "==", MESSAGING_WORKSPACE_ID)),
    (snapshot) => onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as MessageContact)),
    (error) => onError(error)
  );
}

export function subscribeChannels(
  onData: (channels: MessageChannel[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    query(collection(db, "messageChannels"), where("workspaceId", "==", MESSAGING_WORKSPACE_ID)),
    (snapshot) => onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as MessageChannel)),
    (error) => onError(error)
  );
}

export function subscribeMessages(
  conversationId: string,
  onData: (messages: MessageRecord[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    query(collection(db, "messageMessages"), where("conversationId", "==", conversationId)),
    (snapshot) => {
      const rows = snapshot.docs
        .map((item) => ({ id: item.id, ...item.data() }) as MessageRecord)
        .filter((item) => (item.workspaceId || MESSAGING_WORKSPACE_ID) === MESSAGING_WORKSPACE_ID);
      onData(sortMessages(rows));
    },
    (error) => onError(error)
  );
}

export function subscribeQuickReplies(
  onData: (replies: QuickReply[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    query(collection(db, "messageQuickReplies"), where("workspaceId", "==", MESSAGING_WORKSPACE_ID)),
    (snapshot) => {
      const rows = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as QuickReply);
      rows.sort((a, b) => (a.category || "").localeCompare(b.category || "") || (a.title || "").localeCompare(b.title || ""));
      onData(rows);
    },
    (error) => onError(error)
  );
}

export function subscribeFaqs(
  onData: (faqs: Faq[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    query(collection(db, "messageFaqs"), where("workspaceId", "==", MESSAGING_WORKSPACE_ID)),
    (snapshot) => {
      const rows = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as Faq);
      rows.sort((a, b) => (a.category || "").localeCompare(b.category || "") || (a.question || "").localeCompare(b.question || ""));
      onData(rows);
    },
    (error) => onError(error)
  );
}

export function subscribeMessagingSettings(
  onData: (settings: MessagingSettings) => void,
  onError: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, "messageSettings", MESSAGING_WORKSPACE_ID),
    (snapshot) => {
      const stored = (snapshot.data() || {}) as Partial<MessagingSettings>;
      onData({
        ...DEFAULT_MESSAGING_SETTINGS,
        ...stored,
        businessHours: { ...DEFAULT_MESSAGING_SETTINGS.businessHours, ...(stored.businessHours || {}) },
        automation: { ...DEFAULT_MESSAGING_SETTINGS.automation, ...(stored.automation || {}) },
      });
    },
    (error) => onError(error)
  );
}

/* ------------------------------------------------------------------ */
/* Firestore operator actions (protected by firestore.rules)           */
/* ------------------------------------------------------------------ */

export async function markConversationRead(conversationId: string): Promise<void> {
  await updateDoc(doc(db, "messageConversations", conversationId), {
    unreadCount: 0,
    updatedAt: nowIso(),
  });
}

export async function updateConversationMetadata(
  conversationId: string,
  patch: { status?: string; category?: string; notes?: string }
): Promise<void> {
  const clean: Record<string, unknown> = { updatedAt: nowIso() };
  if (patch.status !== undefined) clean.status = patch.status;
  if (patch.category !== undefined) clean.category = patch.category;
  if (patch.notes !== undefined) clean.notes = patch.notes;
  await updateDoc(doc(db, "messageConversations", conversationId), clean);
}

export async function linkContactToCustomer(
  contactId: string,
  customerId: number | null
): Promise<void> {
  await updateDoc(doc(db, "messageContacts", contactId), {
    linkedCustomerId: customerId,
    updatedAt: nowIso(),
  });
}

export async function createQuickReply(input: {
  title: string;
  category: string;
  content: string;
  enabled: boolean;
}): Promise<void> {
  const timestamp = nowIso();
  await addDoc(collection(db, "messageQuickReplies"), {
    workspaceId: MESSAGING_WORKSPACE_ID,
    ...input,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
}

export async function updateQuickReply(
  id: string,
  patch: Partial<Pick<QuickReply, "title" | "category" | "content" | "enabled">>
): Promise<void> {
  await updateDoc(doc(db, "messageQuickReplies", id), { ...patch, updatedAt: nowIso() });
}

export async function deleteQuickReply(id: string): Promise<void> {
  await deleteDoc(doc(db, "messageQuickReplies", id));
}

export { faqMatchKeys };

export interface FaqImportInput {
  question: string;
  questionMy?: string;
  answer: string;
  answerMy?: string;
  category: string;
  keywords?: string;
  manualOnly?: boolean;
  sourceKey?: string;
}

export interface FaqBulkImportResult {
  saved: number;
  skippedDuplicates: string[];
  savedQuestions: string[];
}

export async function createFaq(input: {
  question: string;
  questionMy?: string;
  answer: string;
  answerMy?: string;
  category: string;
  keywords?: string;
  enabled: boolean;
  manualOnly?: boolean;
}): Promise<void> {
  const timestamp = nowIso();
  const payload: Record<string, unknown> = {
    workspaceId: MESSAGING_WORKSPACE_ID,
    question: input.question,
    answer: input.answer,
    category: input.category,
    keywords: input.keywords || "",
    enabled: input.enabled,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  const questionMy = String(input.questionMy || "").trim();
  const answerMy = String(input.answerMy || "").trim();
  if (questionMy) payload.questionMy = questionMy;
  if (answerMy) payload.answerMy = answerMy;
  if (input.manualOnly) payload.manualOnly = true;
  await addDoc(collection(db, "messageFaqs"), payload);
}

export async function updateFaq(
  id: string,
  patch: Partial<
    Pick<
      Faq,
      | "question"
      | "questionMy"
      | "answer"
      | "answerMy"
      | "category"
      | "keywords"
      | "enabled"
      | "manualOnly"
    >
  >
): Promise<void> {
  await updateDoc(doc(db, "messageFaqs", id), { ...patch, updatedAt: nowIso() });
}

// Saves reviewed FAQs as disabled drafts in the existing `messageFaqs`
// collection. Re-checks Firestore immediately before writing and skips
// duplicates (by sourceKey or normalized question/category). Uses a single
// atomic batch: any write error leaves Firestore unchanged.
export async function bulkCreateFaqs(drafts: FaqImportInput[]): Promise<FaqBulkImportResult> {
  const cleaned: Array<
    FaqImportInput & { question: string; answer: string; category: string; keywords: string }
  > = [];
  for (const draft of drafts) {
    const validationError = validateFaqImportDraft(draft);
    if (validationError) throw new Error(validationError);
    cleaned.push({
      ...draft,
      question: String(draft.question || "").trim(),
      answer: String(draft.answer || "").trim(),
      category: String(draft.category || "").trim() || "General",
      keywords: String(draft.keywords || "").trim(),
      questionMy: String(draft.questionMy || "").trim(),
      answerMy: String(draft.answerMy || "").trim(),
    });
  }
  if (!cleaned.length) {
    return { saved: 0, skippedDuplicates: [], savedQuestions: [] };
  }

  const snapshot = await getDocs(
    query(collection(db, "messageFaqs"), where("workspaceId", "==", MESSAGING_WORKSPACE_ID))
  );
  const existing = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as Faq);
  const { unique, skipped } = dedupeFaqImports(existing, cleaned);
  const skippedDuplicates = skipped.map((draft) => draft.question);

  const batch = writeBatch(db);
  const timestamp = nowIso();
  const savedQuestions: string[] = [];

  for (const draft of unique) {
    const payload: Record<string, unknown> = {
      workspaceId: MESSAGING_WORKSPACE_ID,
      question: draft.question,
      answer: draft.answer,
      category: draft.category,
      keywords: draft.keywords,
      // Imported FAQs always start disabled until an admin approves them.
      enabled: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    const questionMy = String(draft.questionMy || "").trim();
    const answerMy = String(draft.answerMy || "").trim();
    if (questionMy) payload.questionMy = questionMy;
    if (answerMy) payload.answerMy = answerMy;
    if (draft.manualOnly || draft.sourceKey === "vpn-starter-14") payload.manualOnly = true;
    if (draft.sourceKey) payload.sourceKey = draft.sourceKey;

    batch.set(doc(collection(db, "messageFaqs")), payload);
    savedQuestions.push(draft.question);
  }

  if (savedQuestions.length > 0) {
    await batch.commit();
  }
  return { saved: savedQuestions.length, skippedDuplicates, savedQuestions };
}

export async function deleteFaq(id: string): Promise<void> {
  await deleteDoc(doc(db, "messageFaqs", id));
}

export async function saveMessagingSettings(settings: MessagingSettings): Promise<void> {
  await setDoc(
    doc(db, "messageSettings", MESSAGING_WORKSPACE_ID),
    {
      ...settings,
      workspaceId: MESSAGING_WORKSPACE_ID,
      updatedAt: nowIso(),
    },
    { merge: true }
  );
}

/* ------------------------------------------------------------------ */
/* Linked VPN customer helpers (read existing VPN collections)         */
/* ------------------------------------------------------------------ */

export async function searchLinkableCustomers(searchText: string): Promise<CustomerLinkOption[]> {
  const { api } = await import("./api");
  const rows = await api.getCustomers(searchText);
  return rows.map((row) => ({
    customer_id: row.customer_id,
    full_name: row.full_name,
    phone_number: row.phone_number,
    status: row.status,
    plan_name: row.plan_name ?? null,
    expires_at: row.expires_at ?? null,
  }));
}

function subscriptionStatusLabel(sub: Record<string, unknown> | null): string {
  if (!sub) return "No subscription";
  const raw = String(sub.status || "").toLowerCase();
  if (raw === "active") {
    const left = Date.parse(String(sub.expiryDate || "")) - Date.now();
    if (Number.isNaN(left) || left < 0) return "Expired";
    return left <= 7 * 24 * 60 * 60 * 1000 ? "Expiring Soon" : "Active";
  }
  if (raw === "canceled") return "Revoked";
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : "Unknown";
}

export async function getLinkedCustomerDetail(
  customerId: string | number
): Promise<LinkedCustomerDetail | null> {
  const numericId = Number(customerId);
  if (!Number.isInteger(numericId) || numericId <= 0) return null;

  const [customerSnap, subsSnap, plansSnap] = await Promise.all([
    getDoc(doc(db, "customers", String(numericId))),
    getDocs(query(collection(db, "subscriptions"), where("customerId", "==", numericId))),
    getDocs(collection(db, "plans")),
  ]);
  if (!customerSnap.exists()) return null;

  const customer = customerSnap.data() as Record<string, unknown>;
  const subs = subsSnap.docs
    .map((item) => ({
      id: Number(item.id),
      data: item.data() as Record<string, unknown>,
    }))
    .sort((a, b) => b.id - a.id);
  const latestSub = subs[0] || null;
  const latestSubData = latestSub ? latestSub.data : null;
  const plans = plansSnap.docs.map((item) => ({
    id: Number(item.id),
    data: item.data() as Record<string, unknown>,
  }));
  const plan =
    latestSubData != null
      ? plans.find((p) => p.id === Number(latestSubData.planId)) || null
      : null;

  return {
    customerId: numericId,
    fullName: String(customer.fullName || "Unknown Customer"),
    phoneNumber: String(customer.phoneNumber || "—"),
    customerStatus: String(customer.status || "Inactive"),
    subscriptionStatus: subscriptionStatusLabel(latestSubData),
    planName: plan ? String(plan.data.name) : null,
    expiryDate:
      latestSubData && latestSubData.expiryDate ? String(latestSubData.expiryDate) : null,
  };
}
