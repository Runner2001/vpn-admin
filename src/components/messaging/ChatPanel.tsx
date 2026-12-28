import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  ArrowLeft,
  ArrowUp,
  Bot,
  Check,
  FileText,
  Image as ImageIcon,
  Info,
  Menu,
  Paperclip,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import type {
  AiStatus,
  BusinessConnection,
  MessageContact,
  MessageConversation,
  MessageRecord,
  QuickReply,
  SendMessagePayload,
} from "../../types/messaging";
import { messagingApi, PROVIDER_LABELS } from "../../services/messaging";
import { StatusBadge } from "../ui/StatusBadge";
import { ProviderIcon } from "./ProviderIcon";

interface ChatPanelProps {
  conversation: MessageConversation;
  contact?: MessageContact;
  messages: MessageRecord[];
  quickReplies: QuickReply[];
  aiStatus: AiStatus | null;
  apiConfigured: boolean;
  canSend: boolean;
  sendDisabledReason?: string | null;
  businessConnection?: BusinessConnection | null;
  businessReplyExpired?: boolean;
  infoOpen?: boolean;
  onBack: () => void;
  onInfo: () => void;
  onToggleResolved: () => void;
  onSend: (payload: SendMessagePayload) => Promise<void>;
  onError: (message: string) => void;
}

interface StagedAttachment {
  fileName: string;
  mimeType: string;
  dataBase64: string;
  size: number;
}

const MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatMessageTime(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function statusLabel(conversation: MessageConversation): string {
  const status = String(conversation.status || "open").toLowerCase();
  if (status === "resolved") return "Resolved";
  if (status === "pending") return "Pending";
  return "Open";
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.onload = () => {
      const result = String(reader.result || "");
      const index = result.indexOf(",");
      resolve(index >= 0 ? result.slice(index + 1) : result);
    };
    reader.readAsDataURL(file);
  });
}

export function ChatPanel({
  conversation,
  contact,
  messages,
  quickReplies,
  aiStatus,
  apiConfigured,
  canSend,
  sendDisabledReason,
  businessConnection = null,
  businessReplyExpired = false,
  infoOpen = false,
  onBack,
  onInfo,
  onToggleResolved,
  onSend,
  onError,
}: ChatPanelProps) {
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState<StagedAttachment | null>(null);
  const [sending, setSending] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summary, setSummary] = useState("");
  const [suggestionLoaded, setSuggestionLoaded] = useState(false);
  const [localError, setLocalError] = useState("");
  const [quickOpen, setQuickOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft("");
    setAttachment(null);
    setSending(false);
    setSummary("");
    setSuggestionLoaded(false);
    setLocalError("");
    setQuickOpen(false);
    setMenuOpen(false);
  }, [conversation.id]);

  // Auto-grow the composer textarea up to max-h-32.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [draft]);

  // Close composer popovers on outside click or Escape.
  useEffect(() => {
    if (!menuOpen && !quickOpen) return;
    function handlePointerDown(event: MouseEvent) {
      if (composerRef.current && !composerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
        setQuickOpen(false);
      }
    }
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setQuickOpen(false);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, quickOpen]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, conversation.id, summary]);

  const displayName = contact?.displayName || "Unknown contact";
  const username = contact?.username ? `@${contact.username}` : "";
  const initial = (displayName || "?").charAt(0).toUpperCase();
  const isResolved = String(conversation.status) === "resolved";
  const enabledQuickReplies = quickReplies.filter((item) => item.enabled !== false);
  const aiConfigured = Boolean(aiStatus?.configured);
  const aiButtonDisabled = !apiConfigured || !aiConfigured || aiLoading;
  const isBusinessConversation =
    conversation.conversationKind === "business" || Boolean(conversation.businessConnectionId);
  const businessAccountName = businessConnection?.user?.name || "your Telegram Business account";
  const businessPermissionMissing = Boolean(
    businessConnection && businessConnection.rights?.can_reply !== true
  );

  function reportError(message: string) {
    setLocalError(message);
    onError(message);
  }

  async function handleFileChange(file: File | undefined) {
    if (!file) return;
    setLocalError("");
    if (file.size > MAX_ATTACHMENT_BYTES) {
      reportError("Attachment is too large. Maximum size is 3 MB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    try {
      const dataBase64 = await readFileAsBase64(file);
      setAttachment({
        fileName: file.name || "attachment",
        mimeType: file.type || "application/octet-stream",
        dataBase64,
        size: file.size,
      });
    } catch (error: unknown) {
      reportError(error instanceof Error ? error.message : "Could not read that file.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSend() {
    if (sending) return;
    if (!apiConfigured) {
      reportError("Messaging API is not configured. Set VITE_MESSAGING_API_URL.");
      return;
    }
    if (!canSend) {
      reportError(sendDisabledReason || "This channel is not connected.");
      return;
    }
    const text = draft.trim();
    if (!text && !attachment) return;

    setSending(true);
    setLocalError("");
    onError("");
    try {
      const payload: SendMessagePayload = { text };
      if (attachment) {
        payload.attachment = {
          fileName: attachment.fileName,
          mimeType: attachment.mimeType,
          dataBase64: attachment.dataBase64,
        };
      }
      await onSend(payload);
      setDraft("");
      setAttachment(null);
      setSuggestionLoaded(false);
    } catch (error: unknown) {
      reportError(error instanceof Error ? error.message : "Could not send the message.");
    } finally {
      setSending(false);
    }
  }

  async function handleSuggestReply() {
    if (!apiConfigured) {
      reportError("Messaging API is not configured. Set VITE_MESSAGING_API_URL.");
      return;
    }
    if (!aiConfigured) {
      reportError("AI is not configured. Add AI_API_KEY in Vercel Environment Variables.");
      return;
    }
    setAiLoading(true);
    setLocalError("");
    onError("");
    try {
      const result = await messagingApi.suggestReply(conversation.id);
      setDraft(result.suggestion);
      setSuggestionLoaded(true);
      textareaRef.current?.focus();
    } catch (error: unknown) {
      reportError(error instanceof Error ? error.message : "Could not generate a reply suggestion.");
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSummarize() {
    if (!apiConfigured) {
      reportError("Messaging API is not configured. Set VITE_MESSAGING_API_URL.");
      return;
    }
    if (!aiConfigured) {
      reportError("AI is not configured. Add AI_API_KEY in Vercel Environment Variables.");
      return;
    }
    setSummaryLoading(true);
    setLocalError("");
    onError("");
    try {
      const result = await messagingApi.summarizeConversation(conversation.id);
      setSummary(result.summary);
    } catch (error: unknown) {
      reportError(error instanceof Error ? error.message : "Could not summarize this conversation.");
    } finally {
      setSummaryLoading(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void handleSend();
    }
  }

  function applyQuickReply(reply: QuickReply) {
    setDraft((previous) => (previous.trim() ? `${previous.trimEnd()}\n${reply.content}` : reply.content));
    setQuickOpen(false);
    textareaRef.current?.focus();
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={onBack}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-gray-100 lg:hidden"
            aria-label="Back to conversations"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-800 font-semibold text-white">
            {initial}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate font-semibold text-slate-800">{displayName}</h3>
              <StatusBadge status={statusLabel(conversation)} />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <ProviderIcon provider={conversation.provider} size={13} />
              <span>{PROVIDER_LABELS[conversation.provider]}</span>
              {isBusinessConversation && (
                <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-medium text-sky-700">
                  Business
                </span>
              )}
              {username && <span className="truncate">· {username}</span>}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            onClick={() => void handleSummarize()}
            disabled={!apiConfigured || !aiConfigured || summaryLoading}
            title={
              !aiConfigured
                ? "AI is not configured in Vercel Environment Variables."
                : "Summarize this conversation (AI)"
            }
            className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs text-slate-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileText size={14} />
            <span className="hidden sm:inline">{summaryLoading ? "Summarizing..." : "Summary"}</span>
          </button>
          <button
            onClick={onToggleResolved}
            className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs text-slate-600 hover:bg-gray-50"
            title={isResolved ? "Reopen conversation" : "Mark conversation as resolved"}
          >
            {isResolved ? <RefreshCw size={14} /> : <Check size={14} />}
            <span className="hidden sm:inline">{isResolved ? "Reopen" : "Resolve"}</span>
          </button>
          <button
            onClick={onInfo}
            aria-expanded={infoOpen}
            aria-label={infoOpen ? "Hide customer details" : "Show customer details"}
            className={`rounded-lg border p-1.5 hover:bg-gray-50 ${
              infoOpen
                ? "border-[var(--color-action-primary-border)] bg-[var(--color-action-primary-subtle)] text-[var(--color-text-link)]"
                : "text-slate-600"
            }`}
            title={infoOpen ? "Hide customer details" : "Customer details"}
          >
            <Info size={16} />
          </button>
        </div>
      </div>

      {isBusinessConversation && (
        <div
          className={`flex items-start gap-2 border-b px-4 py-2 text-xs ${
            businessConnection && businessConnection.isEnabled === false
              ? "bg-red-50 text-red-800"
              : businessPermissionMissing
              ? "bg-red-50 text-red-800"
              : businessReplyExpired
              ? "bg-amber-50 text-amber-800"
              : "bg-sky-50 text-sky-800"
          }`}
        >
          <span className="mt-0.5 shrink-0" aria-hidden="true">
            {businessPermissionMissing || businessConnection?.isEnabled === false ? (
              <ShieldAlert size={14} />
            ) : (
              <Send size={14} />
            )}
          </span>
          <p>
            {businessConnection && businessConnection.isEnabled === false
              ? "This Telegram Business connection is disabled. Reconnect the bot in Telegram Business settings and refresh Channels."
              : businessPermissionMissing
              ? 'The bot does not have the "Reply to messages" business permission. Enable it in Telegram Business settings.'
              : businessReplyExpired
              ? `Replying as ${businessAccountName} is paused: Telegram's 24-hour business reply window has expired. Wait for the customer to send a new message.`
              : `Replying as ${businessAccountName} on behalf of your Telegram account. Telegram allows business replies within 24 hours of the customer's last message.`}
          </p>
        </div>
      )}

      {summary && (
        <div className="flex items-start gap-2 border-b bg-blue-50 px-4 py-3 text-sm text-blue-900">
          <Sparkles size={16} className="mt-0.5 shrink-0 text-blue-600" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">AI conversation summary</p>
            <p className="mt-1 whitespace-pre-wrap">{summary}</p>
          </div>
          <button
            onClick={() => setSummary("")}
            className="shrink-0 text-blue-500 hover:text-blue-800"
            aria-label="Dismiss summary"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-gray-50 p-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No messages yet. Send the first reply below.
          </div>
        ) : (
          messages.map((message) => {
            const outgoing = message.direction === "outgoing";
            const failed = message.status === "failed";
            const deleted = message.deleted === true || message.status === "deleted";
            return (
              <div key={message.id} className={`flex ${outgoing ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[88%] sm:max-w-[75%] ${outgoing ? "items-end" : "items-start"} flex flex-col`}>
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${
                      deleted
                        ? "border border-dashed bg-gray-50 text-slate-400"
                        : outgoing
                        ? failed
                          ? "bg-red-100 text-red-800"
                          : "bg-[var(--color-action-primary-default)] text-white"
                        : "border bg-white text-slate-800"
                    }`}
                  >
                    {deleted ? (
                      <p className="flex items-center gap-1.5 italic text-slate-400">
                        <ShieldAlert size={13} />
                        Message deleted in Telegram
                      </p>
                    ) : (
                      <>
                        {message.attachments && message.attachments.length > 0 && (
                          <div className="mb-1.5 space-y-1.5">
                            {message.attachments.map((item, index) => (
                              <div
                                key={`${message.id}-att-${index}`}
                                className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs ${
                                  outgoing && !failed ? "bg-[var(--color-action-primary-subtle)]" : "bg-gray-100"
                                }`}
                              >
                                {item.type === "image" ? <ImageIcon size={14} /> : <FileText size={14} />}
                                <span className="truncate">
                                  {item.fileName || `${item.type || "attachment"} attachment`}
                                </span>
                                {item.fileSize != null && (
                                  <span className="shrink-0 opacity-75">
                                    {formatBytes(Number(item.fileSize))}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                        {message.text && <p className="whitespace-pre-wrap break-words">{message.text}</p>}
                      </>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 px-1 text-[11px] text-slate-400">
                    <span>{formatMessageTime(message.platformTimestamp || message.createdAt)}</span>
                    {message.edited && !deleted && (
                      <span
                        title={message.editedAt ? `Edited ${formatMessageTime(message.editedAt)}` : "Edited"}
                      >
                        Edited
                      </span>
                    )}
                    {message.automated && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 font-medium text-amber-700">
                        Auto-reply
                      </span>
                    )}
                    {outgoing && !deleted && (
                      <span className={failed ? "font-medium text-red-600" : ""}>
                        {failed
                          ? `Failed${message.errorCode ? ` (${message.errorCode})` : ""}`
                          : message.status === "delivered"
                          ? "Delivered"
                          : "Sent"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      {suggestionLoaded && (
        <div className="flex items-center justify-between gap-2 border-t bg-blue-50 px-4 py-2 text-xs text-blue-800">
          <span className="flex items-center gap-1.5">
            <Sparkles size={14} />
            AI suggestion loaded into the draft. Review or edit it before sending — nothing is sent automatically.
          </span>
          <button onClick={() => setSuggestionLoaded(false)} aria-label="Dismiss AI suggestion notice">
            <X size={14} />
          </button>
        </div>
      )}

      {localError && (
        <div className="border-t bg-red-50 px-4 py-2 text-xs text-red-700">{localError}</div>
      )}

      {!canSend && sendDisabledReason && (
        <div className="border-t bg-amber-50 px-4 py-2 text-xs text-amber-800">{sendDisabledReason}</div>
      )}

      <div ref={composerRef} className="relative border-t bg-white p-3">
        {quickOpen && (
          <div className="absolute bottom-full left-3 z-20 mb-2 max-h-64 w-80 max-w-[calc(100%-1.5rem)] overflow-y-auto rounded-xl border bg-white shadow-lg">
            <div className="flex items-center justify-between border-b px-3 py-2">
              <p className="text-xs font-semibold text-slate-700">Quick replies</p>
              <button onClick={() => setQuickOpen(false)} aria-label="Close quick replies">
                <X size={14} />
              </button>
            </div>
            {enabledQuickReplies.length === 0 ? (
              <p className="p-3 text-xs text-slate-500">
                No enabled quick replies yet. Add your own in the Quick Replies manager.
              </p>
            ) : (
              <div className="divide-y">
                {enabledQuickReplies.map((reply) => (
                  <button
                    key={reply.id}
                    onClick={() => applyQuickReply(reply)}
                    className="block w-full px-3 py-2 text-left hover:bg-gray-50"
                  >
                    <p className="text-xs font-medium text-slate-700">{reply.title}</p>
                    <p className="text-[11px] text-slate-400">{reply.category}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{reply.content}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {menuOpen && (
          <div
            role="menu"
            aria-label="Message actions"
            className="absolute bottom-full right-3 z-20 mb-2 w-56 overflow-hidden rounded-xl border bg-white p-1.5 shadow-lg"
          >
            <button
              role="menuitem"
              onClick={() => {
                setQuickOpen(true);
                setMenuOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 hover:bg-gray-50"
            >
              <FileText size={16} className="text-slate-500" />
              Quick replies
            </button>
            <button
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                fileInputRef.current?.click();
              }}
              disabled={!apiConfigured}
              title="Attach a file (Telegram supports images and documents up to 3 MB)"
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Paperclip size={16} className="text-slate-500" />
              Attach file
            </button>
            <button
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                void handleSuggestReply();
              }}
              disabled={aiButtonDisabled}
              title={
                !aiConfigured
                  ? "AI is not configured. Add AI_API_KEY in Vercel Environment Variables."
                  : "Generate an editable AI reply suggestion"
              }
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles size={16} className="text-slate-500" />
              {aiLoading ? "Thinking..." : "AI reply suggestion"}
            </button>
          </div>
        )}

        {attachment && (
          <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border bg-gray-50 px-3 py-2 text-xs text-slate-600">
            <span className="flex min-w-0 items-center gap-2">
              {attachment.mimeType.startsWith("image/") ? <ImageIcon size={14} /> : <FileText size={14} />}
              <span className="truncate">{attachment.fileName}</span>
              <span className="shrink-0 text-slate-400">{formatBytes(attachment.size)}</span>
            </span>
            <button
              onClick={() => setAttachment(null)}
              className="shrink-0 text-slate-400 hover:text-red-600"
              aria-label="Remove attachment"
            >
              <X size={14} />
            </button>
          </div>
        )}

        <div className="flex items-center gap-2 rounded-full border border-gray-300 bg-white py-2 pl-4 pr-2 transition-colors focus-within:border-[var(--color-action-primary-border)] focus-within:ring-2 focus-within:ring-[var(--color-focus-ring)]">
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            aria-label="Message"
            placeholder="Message..."
            disabled={!apiConfigured}
            className="max-h-32 min-h-[24px] min-w-0 flex-1 resize-none overflow-y-auto bg-transparent py-0 text-base font-medium leading-6 text-slate-800 outline-none placeholder:font-medium placeholder:text-gray-400 disabled:cursor-not-allowed"
          />

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => {
                setQuickOpen(false);
                setMenuOpen((open) => !open);
              }}
              title="Message actions"
              aria-label="Message actions"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-black transition-colors hover:bg-gray-100 ${
                menuOpen ? "bg-gray-100" : ""
              }`}
            >
              <Menu size={24} strokeWidth={2} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(event) => void handleFileChange(event.target.files?.[0])}
            />
            <button
              onClick={() => void handleSend()}
              disabled={sending || !apiConfigured || !canSend || (!draft.trim() && !attachment)}
              title="Send message"
              aria-label="Send message"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-action-primary-default)] text-white transition-colors hover:bg-[var(--color-action-primary-hover)] disabled:cursor-not-allowed disabled:opacity-[0.56]"
            >
              {sending ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : (
                <ArrowUp size={24} strokeWidth={2} />
              )}
            </button>
          </div>
        </div>
        <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
          <Bot size={12} />
          AI drafts are never sent automatically. Press Enter to send, Shift+Enter for a new line.
        </p>
      </div>
    </div>
  );
}
