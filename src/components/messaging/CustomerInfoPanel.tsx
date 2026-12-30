import { useEffect, useState } from "react";
import { Link2, Search, Unlink, X } from "lucide-react";
import type {
  CustomerLinkOption,
  LinkedCustomerDetail,
  MessageContact,
  MessageConversation,
} from "../../types/messaging";
import {
  CONVERSATION_CATEGORIES,
  PROVIDER_LABELS,
  searchLinkableCustomers,
} from "../../services/messaging";
import { StatusBadge } from "../ui/StatusBadge";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Textarea } from "../ui/Textarea";
import { ProviderIcon } from "./ProviderIcon";
import { useTranslation } from "../../i18n/useTranslation";
import { translateError } from "../../i18n/errorMessages";
import { translateStatus } from "../../i18n/labels";

interface CustomerInfoPanelProps {
  conversation: MessageConversation;
  contact?: MessageContact;
  linkedDetail: LinkedCustomerDetail | null;
  linkedLoading: boolean;
  onUpdateMetadata: (patch: { status?: string; category?: string; notes?: string }) => Promise<void>;
  onLinkCustomer: (customerId: number | null) => Promise<void>;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
  onClose?: () => void;
}

export function CustomerInfoPanel({
  conversation,
  contact,
  linkedDetail,
  linkedLoading,
  onUpdateMetadata,
  onLinkCustomer,
  onNotice,
  onError,
  onClose,
}: CustomerInfoPanelProps) {
  const { t, formatDate } = useTranslation();
  const [notes, setNotes] = useState(conversation.notes || "");
  const [savingNotes, setSavingNotes] = useState(false);
  const [savingCategory, setSavingCategory] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<CustomerLinkOption[]>([]);
  const [linking, setLinking] = useState(false);

  useEffect(() => {
    setNotes(conversation.notes || "");
    setPickerOpen(false);
    setSearchText("");
    setResults([]);
  }, [conversation.id, conversation.notes]);

  useEffect(() => {
    if (!pickerOpen) return;
    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(async () => {
      try {
        const rows = await searchLinkableCustomers(searchText);
        if (!cancelled) setResults(rows.slice(0, 25));
      } catch (error: unknown) {
        if (!cancelled) {
          setResults([]);
          onError(translateError(error, "customerInfo.error.search", t));
        }
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [pickerOpen, searchText, onError, t]);

  async function handleCategoryChange(category: string) {
    setSavingCategory(true);
    onError("");
    try {
      await onUpdateMetadata({ category });
    } catch (error: unknown) {
      onError(translateError(error, "customerInfo.error.category", t));
    } finally {
      setSavingCategory(false);
    }
  }

  async function handleSaveNotes() {
    setSavingNotes(true);
    onError("");
    try {
      await onUpdateMetadata({ notes });
      onNotice(t("customerInfo.notice.notesSaved"));
    } catch (error: unknown) {
      onError(translateError(error, "customerInfo.error.notes", t));
    } finally {
      setSavingNotes(false);
    }
  }

  async function handleLink(customerId: number | null) {
    setLinking(true);
    onError("");
    try {
      await onLinkCustomer(customerId);
      onNotice(
        customerId == null
          ? t("customerInfo.notice.unlinked")
          : t("customerInfo.notice.linked")
      );
      setPickerOpen(false);
      setSearchText("");
      setResults([]);
    } catch (error: unknown) {
      onError(translateError(error, "customerInfo.error.link", t));
    } finally {
      setLinking(false);
    }
  }

  const displayName = contact?.displayName || t("customerInfo.unknownContact");
  const username = contact?.username ? `@${contact.username}` : t("customerInfo.noUsername");
  const notesChanged = notes !== (conversation.notes || "");

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h3 className="font-semibold text-slate-800">{t("customerInfo.title")}</h3>
        {onClose && (
          <IconButton
            variant="tertiary"
            size="sm"
            icon={<X />}
            aria-label={t("customerInfo.close")}
            onClick={onClose}
          />
        )}
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        <section className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-800 font-semibold text-white">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-800">{displayName}</p>
              <p className="truncate text-xs text-slate-500">{username}</p>
            </div>
          </div>

          <dl className="space-y-2 rounded-lg border bg-gray-50 p-3 text-xs">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">{t("customerInfo.platform")}</dt>
              <dd className="flex items-center gap-1.5 font-medium text-slate-700">
                <ProviderIcon provider={conversation.provider} size={13} />
                {PROVIDER_LABELS[conversation.provider]}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">{t("customerInfo.platformUserId")}</dt>
              <dd className="truncate font-mono text-slate-700" title={contact?.externalUserId || ""}>
                {contact?.externalUserId || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">{t("customerInfo.firstSeen")}</dt>
              <dd className="text-slate-700">{formatDate(contact?.firstSeenAt)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">{t("customerInfo.lastSeen")}</dt>
              <dd className="text-slate-700">{formatDate(contact?.lastSeenAt)}</dd>
            </div>
          </dl>
        </section>

        <section className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">
            {t("customerInfo.conversationStatus")}
          </label>
          <StatusBadge status={conversation.status || "open"} />
        </section>

        <section className="space-y-2">
          <Select
            id="conversation-category"
            label={t("customerInfo.category")}
            value={conversation.category || "New Inquiry"}
            onChange={(event) => void handleCategoryChange(event.target.value)}
            disabled={savingCategory}
          >
            {Array.from(new Set([...CONVERSATION_CATEGORIES, conversation.category].filter(Boolean))).map(
              (category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              )
            )}
          </Select>
        </section>

        <section className="space-y-2">
          <Textarea
            id="conversation-notes"
            label={t("customerInfo.internalNotes")}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={4}
            placeholder={t("customerInfo.notesPlaceholder")}
            className="resize-y"
          />
          <button
            onClick={() => void handleSaveNotes()}
            disabled={!notesChanged || savingNotes}
            className="rounded-lg bg-[var(--color-action-primary-default)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--color-action-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savingNotes ? t("customerInfo.saving") : t("customerInfo.saveNotes")}
          </button>
        </section>

        <section className="space-y-2 border-t pt-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-800">
              {t("customerInfo.linkedCustomer")}
            </h4>
            <Link2 size={15} className="text-slate-400" />
          </div>

          {contact?.linkedCustomerId != null ? (
            <div className="space-y-3">
              {linkedLoading ? (
                <p className="rounded-lg border bg-gray-50 p-3 text-xs text-slate-500">
                  {t("customerInfo.loadingLinked")}
                </p>
              ) : linkedDetail ? (
                <div className="space-y-2 rounded-lg border p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-slate-800">{linkedDetail.fullName}</p>
                    <span className="text-slate-400">#{linkedDetail.customerId}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{t("customerInfo.customerStatus")}</span>
                    <StatusBadge status={linkedDetail.customerStatus} />
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{t("customerInfo.subscription")}</span>
                    <StatusBadge status={linkedDetail.subscriptionStatus} />
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{t("customerInfo.plan")}</span>
                    <span className="font-medium text-slate-700">{linkedDetail.planName || "—"}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{t("customerInfo.expires")}</span>
                    <span className="font-medium text-slate-700">{formatDate(linkedDetail.expiryDate)}</span>
                  </div>
                </div>
              ) : (
                <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  {t("customerInfo.linkedNotFound")}
                </p>
              )}
              <button
                onClick={() => void handleLink(null)}
                disabled={linking}
                className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs text-slate-600 hover:bg-gray-50 disabled:opacity-50"
              >
                <Unlink size={13} />
                {linking ? t("customerInfo.unlinking") : t("customerInfo.unlink")}
              </button>
              <p className="text-[11px] text-slate-400">{t("customerInfo.keysNote")}</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-slate-500">{t("customerInfo.notLinked")}</p>
              <button
                onClick={() => setPickerOpen((open) => !open)}
                className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-[var(--color-text-link)] hover:bg-[var(--color-action-primary-subtle)]"
              >
                <Link2 size={13} />
                {pickerOpen ? t("customerInfo.cancelLinking") : t("customerInfo.linkExisting")}
              </button>
              {pickerOpen && (
                <div className="space-y-2 rounded-lg border p-3">
                  <div className="relative">
                    <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <Input
                      aria-label={t("customerInfo.searchCustomersLabel")}
                      value={searchText}
                      onChange={(event) => setSearchText(event.target.value)}
                      placeholder={t("customerInfo.searchPlaceholder")}
                      containerClassName="w-full"
                      className="pl-8"
                    />
                  </div>
                  {searching ? (
                    <p className="text-xs text-slate-400">{t("customerInfo.searching")}</p>
                  ) : results.length === 0 ? (
                    <p className="text-xs text-slate-400">{t("customerInfo.noMatches")}</p>
                  ) : (
                    <div className="max-h-52 space-y-1 overflow-y-auto">
                      {results.map((customer) => (
                        <button
                          key={customer.customer_id}
                          onClick={() => void handleLink(Number(customer.customer_id))}
                          disabled={linking}
                          className="block w-full rounded-lg border px-2.5 py-2 text-left text-xs hover:bg-[var(--color-action-primary-subtle)] disabled:opacity-50"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-slate-700">{customer.full_name}</span>
                            <span className="text-slate-400">#{customer.customer_id}</span>
                          </div>
                          <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                            <span>{customer.phone_number}</span>
                            <span>{translateStatus(customer.status, t)}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  <p className="text-[11px] text-slate-400">{t("customerInfo.manualOnlyNote")}</p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
