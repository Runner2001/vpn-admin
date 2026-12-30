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
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { ProviderIcon } from "./ProviderIcon";
import { useTranslation } from "../../i18n/useTranslation";
import { translateError } from "../../i18n/errorMessages";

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

function formatMessageTime(iso: string | null | undefined, locale: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(locale === "my-MM" ? "my-MM" : [], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function readFileAsBase64(file: File, errorMessage: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(errorMessage));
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
  const { t, language } = useTranslation();
  const locale = language === "my" ? "my-MM" : "en-GB";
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
  const inputRef = useRef<HTMLInputElement>(null);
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

  const displayName = contact?.displayName || t("chat.unknownContact");
  const username = contact?.username ? `@${contact.username}` : "";
  const initial = (displayName || "?").charAt(0).toUpperCase();
  const isResolved = String(conversation.status) === "resolved";
  const enabledQuickReplies = quickReplies.filter((item) => item.enabled !== false);
  const aiConfigured = Boolean(aiStatus?.configured);
  const aiButtonDisabled = !apiConfigured || !aiConfigured || aiLoading;
  const isBusinessConversation =
    conversation.conversationKind === "business" || Boolean(conversation.businessConnectionId);
  const businessAccountName = businessConnection?.user?.name || t("chat.businessAccountFallback");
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
      reportError(t("chat.attachmentTooLarge"));
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    try {
      const dataBase64 = await readFileAsBase64(file, t("chat.readFileFailed"));
      setAttachment({
        fileName: file.name || "attachment",
        mimeType: file.type || "application/octet-stream",
        dataBase64,
        size: file.size,
      });
    } catch (error: unknown) {
      reportError(translateError(error, "chat.readFileFailed", t));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSend() {
    if (sending) return;
    if (!apiConfigured) {
      reportError(t("chat.apiNotConfigured"));
      return;
    }
    if (!canSend) {
      reportError(sendDisabledReason || t("chat.channelNotConnected"));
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
      reportError(translateError(error, "chat.sendFailed", t));
    } finally {
      setSending(false);
    }
  }

  async function handleSuggestReply() {
    if (!apiConfigured) {
      reportError(t("chat.apiNotConfigured"));
      return;
    }
    if (!aiConfigured) {
      reportError(t("chat.aiNotConfigured"));
      return;
    }
    setAiLoading(true);
    setLocalError("");
    onError("");
    try {
      const result = await messagingApi.suggestReply(conversation.id);
      setDraft(result.suggestion);
      setSuggestionLoaded(true);
      inputRef.current?.focus();
    } catch (error: unknown) {
      reportError(translateError(error, "chat.suggestFailed", t));
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSummarize() {
    if (!apiConfigured) {
      reportError(t("chat.apiNotConfigured"));
      return;
    }
    if (!aiConfigured) {
      reportError(t("chat.aiNotConfigured"));
      return;
    }
    setSummaryLoading(true);
    setLocalError("");
    onError("");
    try {
      const result = await messagingApi.summarizeConversation(conversation.id);
      setSummary(result.summary);
    } catch (error: unknown) {
      reportError(translateError(error, "chat.summarizeFailed", t));
    } finally {
      setSummaryLoading(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void handleSend();
    }
  }

  function applyQuickReply(reply: QuickReply) {
    const content = reply.content.replace(/\s*\n\s*/g, " ");
    setDraft((previous) => (previous.trim() ? `${previous.trimEnd()} ${content}` : content));
    setQuickOpen(false);
    inputRef.current?.focus();
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <IconButton
            variant="tertiary"
            size="sm"
            className="lg:hidden"
            icon={<ArrowLeft />}
            aria-label={t("chat.backToConversations")}
            onClick={onBack}
          />
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-800 font-semibold text-white">
            {initial}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate font-semibold text-slate-800">{displayName}</h3>
              <StatusBadge status={conversation.status || "open"} />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <ProviderIcon provider={conversation.provider} size={13} />
              <span>{PROVIDER_LABELS[conversation.provider]}</span>
              {isBusinessConversation && (
                <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-medium text-sky-700">
                  {t("messages.businessTag")}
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
                ? t("chat.summarizeTitleNoAi")
                : t("chat.summarizeTitle")
            }
            className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs text-slate-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileText size={14} />
            <span className="hidden sm:inline">
              {summaryLoading ? t("chat.summarizing") : t("chat.summary")}
            </span>
          </button>
          <button
            onClick={onToggleResolved}
            className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs text-slate-600 hover:bg-gray-50"
            title={isResolved ? t("chat.reopenTitle") : t("chat.resolveTitle")}
          >
            {isResolved ? <RefreshCw size={14} /> : <Check size={14} />}
            <span className="hidden sm:inline">
              {isResolved ? t("chat.reopen") : t("chat.resolve")}
            </span>
          </button>
          <IconButton
            variant={infoOpen ? "secondary" : "tertiary"}
            size="sm"
            icon={<Info />}
            onClick={onInfo}
            aria-expanded={infoOpen}
            aria-label={
              infoOpen ? t("chat.hideCustomerDetails") : t("chat.showCustomerDetails")
            }
            title={infoOpen ? t("chat.hideCustomerDetails") : t("chat.customerDetails")}
          />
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
              ? t("chat.businessDisabledBanner")
              : businessPermissionMissing
              ? t("chat.businessPermissionBanner")
              : businessReplyExpired
              ? t("chat.businessExpiredBanner", { name: businessAccountName })
              : t("chat.businessActiveBanner", { name: businessAccountName })}
          </p>
        </div>
      )}

      {summary && (
        <div className="flex items-start gap-2 border-b bg-blue-50 px-4 py-3 text-sm text-blue-900">
          <Sparkles size={16} className="mt-0.5 shrink-0 text-blue-600" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              {t("chat.summaryTitle")}
            </p>
            <p className="mt-1 whitespace-pre-wrap">{summary}</p>
          </div>
          <IconButton
            variant="tertiary"
            size="sm"
            className="shrink-0"
            icon={<X />}
            aria-label={t("chat.dismissSummary")}
            onClick={() => setSummary("")}
          />
        </div>
      )}

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-gray-50 p-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            {t("chat.noMessages")}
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
                        {t("chat.messageDeleted")}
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
                                  {item.fileName ||
                                    t("chat.attachmentFallback", {
                                      type: item.type || "attachment",
                                    })}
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
                    <span>
                      {formatMessageTime(
                        message.platformTimestamp || message.createdAt,
                        locale
                      )}
                    </span>
                    {message.edited && !deleted && (
                      <span
                        title={
                          message.editedAt
                            ? t("chat.editedAt", {
                                time: formatMessageTime(message.editedAt, locale),
                              })
                            : t("chat.edited")
                        }
                      >
                        {t("chat.edited")}
                      </span>
                    )}
                    {message.automated && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 font-medium text-amber-700">
                        {t("chat.autoReply")}
                      </span>
                    )}
                    {outgoing && !deleted && (
                      <span className={failed ? "font-medium text-red-600" : ""}>
                        {failed
                          ? message.errorCode
                            ? t("chat.failedWithCode", { code: message.errorCode })
                            : t("chat.failed")
                          : message.status === "delivered"
                          ? t("chat.delivered")
                          : t("chat.sent")}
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
            {t("chat.suggestionNotice")}
          </span>
          <IconButton
            variant="tertiary"
            size="sm"
            className="shrink-0"
            icon={<X />}
            aria-label={t("chat.dismissSuggestion")}
            onClick={() => setSuggestionLoaded(false)}
          />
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
              <p className="text-xs font-semibold text-slate-700">{t("chat.quickReplies")}</p>
              <IconButton
                variant="tertiary"
                size="sm"
                icon={<X />}
                aria-label={t("chat.closeQuickReplies")}
                onClick={() => setQuickOpen(false)}
              />
            </div>
            {enabledQuickReplies.length === 0 ? (
              <p className="p-3 text-xs text-slate-500">{t("chat.noQuickReplies")}</p>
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
            aria-label={t("chat.messageActions")}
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
              {t("chat.quickReplies")}
            </button>
            <button
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                fileInputRef.current?.click();
              }}
              disabled={!apiConfigured}
              title={t("chat.attachFileTitle")}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Paperclip size={16} className="text-slate-500" />
              {t("chat.attachFile")}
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
                  ? t("chat.aiNotConfigured")
                  : t("chat.aiSuggestionTitle")
              }
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles size={16} className="text-slate-500" />
              {aiLoading ? t("chat.thinking") : t("chat.aiSuggestion")}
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
            <IconButton
              variant="tertiary"
              size="sm"
              className="shrink-0"
              icon={<X />}
              aria-label={t("chat.removeAttachment")}
              onClick={() => setAttachment(null)}
            />
          </div>
        )}

        <div
          className="flex cursor-text items-center gap-2 rounded-ds-6 border border-gray-300 bg-white py-2 pl-4 pr-2 transition-colors focus-within:border-[var(--color-action-primary-border)] focus-within:ring-2 focus-within:ring-[var(--color-focus-ring)]"
          onClick={(event) => {
            if (!(event.target instanceof Element) || !event.target.closest("button")) {
              inputRef.current?.focus();
            }
          }}
        >
          <Input
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            type="text"
            aria-label={t("chat.messageLabel")}
            placeholder={t("chat.messagePlaceholder")}
            disabled={!apiConfigured}
            size="sm"
            containerClassName="min-w-0 flex-1"
            className="!h-auto !min-h-0 !rounded-none !border-0 !bg-transparent !px-0 !py-0 !shadow-none focus:!border-0 focus:!shadow-none"
          />

          <div className="flex shrink-0 items-center gap-2">
            <IconButton
              variant={menuOpen ? "secondary" : "tertiary"}
              size="sm"
              className="shrink-0"
              icon={<Menu />}
              onClick={() => {
                setQuickOpen(false);
                setMenuOpen((open) => !open);
              }}
              title={t("chat.messageActions")}
              aria-label={t("chat.messageActions")}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            />
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(event) => void handleFileChange(event.target.files?.[0])}
            />
            <IconButton
              variant="primary"
              size="sm"
              className="shrink-0"
              icon={<ArrowUp />}
              loading={sending}
              disabled={!apiConfigured || !canSend || (!draft.trim() && !attachment)}
              title={t("chat.sendMessage")}
              aria-label={t("chat.sendMessage")}
              onClick={() => void handleSend()}
            />
          </div>
        </div>
        <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
          <Bot size={12} />
          {t("chat.aiFooter")}
        </p>
      </div>
    </div>
  );
}
