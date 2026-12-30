import { useMemo, useState } from "react";
import { Inbox, Search } from "lucide-react";
import type { MessageContact, MessageConversation, MessagingProvider } from "../../types/messaging";
import { PROVIDER_LABELS } from "../../services/messaging";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { ProviderIcon } from "./ProviderIcon";
import { useTranslation } from "../../i18n/useTranslation";

type ListTab = "all" | "unread" | "open" | "resolved";

interface ConversationListProps {
  conversations: MessageConversation[];
  contacts: Map<string, MessageContact>;
  selectedId: string | null;
  onSelect: (conversationId: string) => void;
  globalSearch?: string;
}

const PROVIDER_FILTER_VALUES: Array<"all" | MessagingProvider> = [
  "all",
  "telegram",
  "messenger",
  "tiktok",
];

export function ConversationList({
  conversations,
  contacts,
  selectedId,
  onSelect,
  globalSearch = "",
}: ConversationListProps) {
  const { t, language, formatDate, timeAgo } = useTranslation();
  const [tab, setTab] = useState<ListTab>("all");
  const [providerFilter, setProviderFilter] = useState<"all" | MessagingProvider>("all");
  const [search, setSearch] = useState("");
  const effectiveSearch = search.trim() || globalSearch.trim();

  const locale = language === "my" ? "my-MM" : "en-GB";

  function conversationTime(iso?: string): string {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    const now = new Date();
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
    }
    if (date.getFullYear() === now.getFullYear()) {
      return date.toLocaleDateString(locale, { month: "short", day: "numeric" });
    }
    return formatDate(iso);
  }

  const TABS_META: Array<{ value: ListTab; label: string }> = [
    { value: "all", label: t("conversationList.tab.all") },
    { value: "unread", label: t("conversationList.tab.unread") },
    { value: "open", label: t("conversationList.tab.open") },
    { value: "resolved", label: t("conversationList.tab.resolved") },
  ];

  const counts = useMemo(
    () => ({
      all: conversations.length,
      unread: conversations.filter((item) => Number(item.unreadCount || 0) > 0).length,
      open: conversations.filter((item) => String(item.status || "open") !== "resolved").length,
      resolved: conversations.filter((item) => String(item.status) === "resolved").length,
    }),
    [conversations]
  );

  const filtered = useMemo(() => {
    const q = effectiveSearch.toLowerCase();
    return conversations.filter((conversation) => {
      const contact = contacts.get(conversation.contactId);
      if (providerFilter !== "all" && conversation.provider !== providerFilter) return false;
      if (tab === "unread" && Number(conversation.unreadCount || 0) <= 0) return false;
      if (tab === "open" && String(conversation.status || "open") === "resolved") return false;
      if (tab === "resolved" && String(conversation.status) !== "resolved") return false;
      if (!q) return true;
      const haystack = [
        contact?.displayName,
        contact?.username,
        conversation.lastMessage,
        conversation.category,
        conversation.status,
        PROVIDER_LABELS[conversation.provider],
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [conversations, contacts, providerFilter, tab, effectiveSearch]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">{t("conversationList.title")}</h3>
          <span className="text-xs text-slate-400">
            {t("conversationList.total", { count: counts.all })}
          </span>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label={t("conversationList.searchLabel")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("conversationList.searchPlaceholder")}
            containerClassName="w-full"
            className="pl-9"
          />
        </div>

        <div className="flex gap-1 overflow-x-auto pb-1">
          {TABS_META.map((item) => (
            <button
              key={item.value}
              onClick={() => setTab(item.value)}
              className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                tab === item.value
                  ? "bg-[var(--color-action-primary-default)] text-white"
                  : "bg-gray-100 text-slate-600 hover:bg-gray-200"
              }`}
            >
              {item.label}
              {counts[item.value] > 0 && (
                <span className="ml-1 opacity-80">{counts[item.value]}</span>
              )}
            </button>
          ))}
        </div>

        <Select
          value={providerFilter}
          onChange={(event) => setProviderFilter(event.target.value as "all" | MessagingProvider)}
          aria-label={t("conversationList.filterLabel")}
          containerClassName="w-full"
        >
          {PROVIDER_FILTER_VALUES.map((value) => (
            <option key={value} value={value}>
              {value === "all" ? t("conversationList.tab.all") : PROVIDER_LABELS[value]}
            </option>
          ))}
        </Select>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm text-slate-400">
            <Inbox size={28} />
            <p>
              {conversations.length === 0
                ? t("conversationList.empty")
                : t("conversationList.noMatch")}
            </p>
            {conversations.length === 0 && (
              <p className="text-xs">{t("conversationList.connectHint")}</p>
            )}
          </div>
        ) : (
          <ul className="divide-y">
            {filtered.map((conversation) => {
              const contact = contacts.get(conversation.contactId);
              const name = contact?.displayName || t("conversationList.unknownContact");
              const username = contact?.username ? `@${contact.username}` : "";
              const unread = Number(conversation.unreadCount || 0);
              const isResolved = String(conversation.status) === "resolved";
              const isSelected = conversation.id === selectedId;
              return (
                <li key={conversation.id}>
                  <button
                    onClick={() => onSelect(conversation.id)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition ${
                      isSelected ? "bg-[var(--color-action-primary-subtle)]" : "hover:bg-gray-50"
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${
                        conversation.provider === "telegram"
                          ? "bg-sky-500"
                          : conversation.provider === "messenger"
                          ? "bg-indigo-600"
                          : "bg-slate-800"
                      }`}
                    >
                      <ProviderIcon provider={conversation.provider} size={17} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className={`truncate text-sm ${unread > 0 ? "font-bold text-slate-900" : "font-medium text-slate-700"}`}>
                          {name}
                        </p>
                        <span className="shrink-0 text-[11px] text-slate-400">
                          {conversationTime(conversation.lastMessageAt)}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                        <span>{PROVIDER_LABELS[conversation.provider]}</span>
                        {(conversation.conversationKind === "business" ||
                          Boolean(conversation.businessConnectionId)) && (
                          <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-medium text-sky-700">
                            {t("messages.businessTag")}
                          </span>
                        )}
                        {username && <span className="truncate">· {username}</span>}
                        <span aria-hidden="true" title={timeAgo(conversation.lastMessageAt)} />
                      </div>
                      <div className="mt-1 flex items-start justify-between gap-2">
                        <p className={`truncate text-xs ${unread > 0 ? "font-medium text-slate-700" : "text-slate-500"}`}>
                          {conversation.lastMessageDirection === "outgoing" && (
                            <span className="text-slate-400">{t("conversationList.you")}</span>
                          )}
                          {conversation.lastMessage || t("conversationList.noMessages")}
                        </p>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {conversation.category && (
                            <span className="hidden max-w-[100px] truncate rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 sm:inline">
                              {conversation.category}
                            </span>
                          )}
                          {unread > 0 && (
                            <span className="rounded-full bg-[var(--color-action-primary-default)] px-1.5 py-0.5 text-[10px] font-bold text-white">
                              {unread > 99 ? "99+" : unread}
                            </span>
                          )}
                          {isResolved && (
                            <span className="rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] font-medium text-green-700">
                              {t("status.resolved")}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
