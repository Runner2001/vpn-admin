import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import type { Faq } from "../../domain/faq/entities";
import { FAQ_CATEGORY_HINTS } from "../../domain/faq/library";
import type { AiStatus, MessagingSettings } from "../../domain/messaging/entities";
import {
  createFaq,
  deleteFaq,
  MESSAGING_WORKSPACE_ID,
  saveMessagingSettings,
  toggleFaqEnabled,
  updateFaq,
} from "../../services/messaging";
import { AlertBanner } from "../ui/AlertBanner";
import { StatusBadge } from "../ui/StatusBadge";
import { IconButton } from "../ui/IconButton";
import { Input } from "../ui/Input";
import { Textarea } from "../ui/Textarea";
import { FaqBulkImport } from "./FaqBulkImport";
import { useTranslation } from "../../i18n/useTranslation";
import { translateError } from "../../i18n/errorMessages";

interface AutomationSettingsModalProps {
  settings: MessagingSettings;
  faqs: Faq[];
  aiStatus: AiStatus | null;
  onClose: () => void;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
}

type ModalTab = "faqs" | "import" | "automation";

const EMPTY_FAQ_FORM = {
  question: "",
  questionMy: "",
  answer: "",
  answerMy: "",
  category: "General",
  keywords: "",
  enabled: true,
  manualOnly: false,
};

function cloneSettings(settings: MessagingSettings): MessagingSettings {
  return {
    workspaceId: settings.workspaceId || MESSAGING_WORKSPACE_ID,
    policies: settings.policies || "",
    businessHours: { ...settings.businessHours },
    automation: { ...settings.automation },
    updatedAt: settings.updatedAt,
  };
}

export function AutomationSettingsModal({
  settings,
  faqs,
  aiStatus,
  onClose,
  onNotice,
  onError,
}: AutomationSettingsModalProps) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<ModalTab>("faqs");
  const [form, setForm] = useState<MessagingSettings>(() => cloneSettings(settings));
  const [savingSettings, setSavingSettings] = useState(false);
  const [faqForm, setFaqForm] = useState(EMPTY_FAQ_FORM);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [savingFaq, setSavingFaq] = useState(false);
  const [localError, setLocalError] = useState("");
  const [localNotice, setLocalNotice] = useState("");

  useEffect(() => {
    setForm(cloneSettings(settings));
  }, [settings]);

  function clearFeedback() {
    setLocalError("");
    setLocalNotice("");
    onError("");
  }

  function resetFaqForm() {
    setFaqForm({ ...EMPTY_FAQ_FORM });
    setEditingFaqId(null);
  }

  async function handleFaqSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearFeedback();
    const question = faqForm.question.trim();
    const questionMy = faqForm.questionMy.trim();
    const answer = faqForm.answer.trim();
    const answerMy = faqForm.answerMy.trim();
    const category = faqForm.category.trim() || "General";
    const keywords = faqForm.keywords.trim();
    if (!question || !answer) {
      setLocalError(t("automation.error.required"));
      return;
    }
    setSavingFaq(true);
    try {
      if (editingFaqId) {
        await updateFaq(editingFaqId, {
          question,
          questionMy,
          answer,
          answerMy,
          category,
          keywords,
          enabled: faqForm.enabled,
          manualOnly: faqForm.manualOnly,
        });
        const message = t("automation.notice.updated");
        setLocalNotice(message);
        onNotice(message);
      } else {
        await createFaq({
          question,
          questionMy,
          answer,
          answerMy,
          category,
          keywords,
          enabled: faqForm.enabled,
          manualOnly: faqForm.manualOnly,
        });
        const message = t("automation.notice.created");
        setLocalNotice(message);
        onNotice(message);
      }
      resetFaqForm();
    } catch (error: unknown) {
      const message = translateError(error, "automation.error.save", t);
      setLocalError(message);
      onError(message);
    } finally {
      setSavingFaq(false);
    }
  }

  async function handleFaqDelete(faq: Faq) {
    if (!window.confirm(t("automation.confirmDelete"))) return;
    clearFeedback();
    try {
      await deleteFaq(faq.id);
      if (editingFaqId === faq.id) resetFaqForm();
      const message = t("automation.notice.deleted");
      setLocalNotice(message);
      onNotice(message);
    } catch (error: unknown) {
      const message = translateError(error, "automation.error.delete", t);
      setLocalError(message);
      onError(message);
    }
  }

  async function handleFaqToggle(faq: Faq) {
    clearFeedback();
    try {
      await toggleFaqEnabled(faq);
    } catch (error: unknown) {
      const message = translateError(error, "automation.error.update", t);
      setLocalError(message);
      onError(message);
    }
  }

  function handleFaqsImported(message: string) {
    setLocalError("");
    setLocalNotice("");
    onError("");
    setTab("faqs");
    setLocalNotice(message);
    onNotice(message);
  }

  async function handleSaveSettings() {
    clearFeedback();
    setSavingSettings(true);
    try {
      await saveMessagingSettings({
        workspaceId: MESSAGING_WORKSPACE_ID,
        policies: form.policies.trim(),
        businessHours: {
          enabled: Boolean(form.businessHours.enabled),
          start: form.businessHours.start || "09:00",
          end: form.businessHours.end || "18:00",
          timezone: form.businessHours.timezone.trim() || "UTC",
        },
        automation: {
          enabled: Boolean(form.automation.enabled),
          welcomeEnabled: Boolean(form.automation.welcomeEnabled),
          welcomeMessage: form.automation.welcomeMessage.trim(),
          businessHoursMessage: form.automation.businessHoursMessage.trim(),
          faqAutoReplyEnabled: Boolean(form.automation.faqAutoReplyEnabled),
          handoverMessage: form.automation.handoverMessage.trim(),
        },
      });
      const message = t("automation.notice.settingsSaved");
      setLocalNotice(message);
      onNotice(message);
    } catch (error: unknown) {
      const message = translateError(error, "automation.error.saveSettings", t);
      setLocalError(message);
      onError(message);
    } finally {
      setSavingSettings(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800">{t("automation.title")}</h3>
            <p className="text-xs text-slate-500">{t("automation.subtitle")}</p>
          </div>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label={t("automation.close")}
            onClick={onClose}
          />
        </div>

        <div className="mb-4 flex gap-2 border-b pb-2">
          <button
            onClick={() => setTab("faqs")}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              tab === "faqs" ? "bg-[var(--color-action-primary-default)] text-white" : "bg-gray-100 text-slate-600 hover:bg-gray-200"
            }`}
          >
            {t("automation.tab.faqs")}
          </button>
          <button
            onClick={() => setTab("import")}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              tab === "import" ? "bg-[var(--color-action-primary-default)] text-white" : "bg-gray-100 text-slate-600 hover:bg-gray-200"
            }`}
          >
            {t("automation.tab.import")}
          </button>
          <button
            onClick={() => setTab("automation")}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              tab === "automation" ? "bg-[var(--color-action-primary-default)] text-white" : "bg-gray-100 text-slate-600 hover:bg-gray-200"
            }`}
          >
            {t("automation.tab.automation")}
          </button>
        </div>

        <div className="mb-4 space-y-2">
          {localNotice && <AlertBanner type="success" message={localNotice} onDismiss={() => setLocalNotice("")} />}
          {localError && <AlertBanner type="error" message={localError} onDismiss={() => setLocalError("")} />}
        </div>

        {tab === "faqs" && (
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-700">{t("automation.faqsTitle")}</h4>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">
                    {t("quickReplies.total", { count: faqs.length })}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTab("import")}
                    className="rounded-lg border px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-gray-50"
                  >
                    {t("automation.bulkImport")}
                  </button>
                </div>
              </div>
              {faqs.length === 0 ? (
                <div className="rounded-lg border bg-gray-50 p-4 text-xs text-slate-500">
                  {t("automation.empty")}
                </div>
              ) : (
                <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                  {faqs.map((faq) => (
                    <div key={faq.id} className="rounded-lg border p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-800">{faq.question}</p>
                          {faq.questionMy && (
                            <p className="mt-0.5 text-xs text-slate-600">{faq.questionMy}</p>
                          )}
                          <div className="mt-1 flex flex-wrap items-center gap-1">
                            <span className="text-[11px] text-slate-400">{faq.category}</span>
                            {faq.manualOnly && (
                              <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-medium text-red-700">
                                {t("automation.manualOnly")}
                              </span>
                            )}
                            {faq.sourceKey && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                                {t("automation.starterLibrary")}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            onClick={() => void handleFaqToggle(faq)}
                            className={`rounded px-2 py-1 text-[11px] font-medium ${
                              faq.enabled ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {faq.enabled ? t("common.enabled") : t("common.disabled")}
                          </button>
                          <IconButton
                            variant="tertiary"
                            size="sm"
                            icon={<Pencil />}
                            onClick={() => {
                              clearFeedback();
                              setEditingFaqId(faq.id);
                              setFaqForm({
                                question: faq.question,
                                questionMy: faq.questionMy || "",
                                answer: faq.answer,
                                answerMy: faq.answerMy || "",
                                category: faq.category || "General",
                                keywords: faq.keywords || "",
                                enabled: faq.enabled !== false,
                                manualOnly: faq.manualOnly === true,
                              });
                            }}
                            title={t("automation.editFaq")}
                            aria-label={t("automation.editFaqAria", { question: faq.question })}
                          />
                          <IconButton
                            variant="tertiary"
                            size="sm"
                            icon={<Trash2 />}
                            onClick={() => void handleFaqDelete(faq)}
                            title={t("automation.deleteFaq")}
                            aria-label={t("automation.deleteFaqAria", { question: faq.question })}
                          />
                        </div>
                      </div>
                      <div className="mt-2 space-y-1.5">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                            {t("automation.answerEn")}
                          </p>
                          <p className="mt-0.5 line-clamp-4 whitespace-pre-wrap text-xs text-slate-500">
                            {faq.answer}
                          </p>
                        </div>
                        {faq.answerMy && (
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                              {t("automation.answerMy")}
                            </p>
                            <p className="mt-0.5 line-clamp-4 whitespace-pre-wrap text-xs text-slate-500">
                              {faq.answerMy}
                            </p>
                          </div>
                        )}
                      </div>
                      {faq.keywords && (
                        <p className="mt-1 break-words text-[11px] text-slate-400">
                          {t("automation.keywords", { keywords: faq.keywords })}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleFaqSubmit} className="space-y-3 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-700">
                  {editingFaqId ? t("automation.editFaq") : t("automation.newFaq")}
                </h4>
                {editingFaqId && (
                  <button type="button" onClick={resetFaqForm} className="text-xs text-slate-500 hover:underline">
                    {t("automation.cancelEdit")}
                  </button>
                )}
              </div>
              <Input
                id="faq-question"
                label={t("automation.qEn")}
                value={faqForm.question}
                onChange={(event) => setFaqForm({ ...faqForm, question: event.target.value })}
                required
              />
              <Input
                id="faq-question-my"
                label={t("automation.qMy")}
                value={faqForm.questionMy}
                onChange={(event) => setFaqForm({ ...faqForm, questionMy: event.target.value })}
              />
              <Textarea
                id="faq-answer"
                label={t("automation.aEn")}
                value={faqForm.answer}
                onChange={(event) => setFaqForm({ ...faqForm, answer: event.target.value })}
                required
                rows={4}
                className="resize-y"
              />
              <Textarea
                id="faq-answer-my"
                label={t("automation.aMy")}
                value={faqForm.answerMy}
                onChange={(event) => setFaqForm({ ...faqForm, answerMy: event.target.value })}
                rows={4}
                className="resize-y"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="min-w-0">
                  <Input
                    id="faq-category"
                    label={t("automation.category")}
                    list="faq-category-options"
                    value={faqForm.category}
                    onChange={(event) => setFaqForm({ ...faqForm, category: event.target.value })}
                  />
                  <datalist id="faq-category-options">
                    {FAQ_CATEGORY_HINTS.map((category) => (
                      <option key={category} value={category} />
                    ))}
                  </datalist>
                </div>
                <Input
                  id="faq-keywords"
                  label={t("automation.keywordTriggers")}
                  value={faqForm.keywords}
                  onChange={(event) => setFaqForm({ ...faqForm, keywords: event.target.value })}
                  placeholder={t("automation.keywordPlaceholder")}
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={faqForm.enabled}
                  onChange={(event) => setFaqForm({ ...faqForm, enabled: event.target.checked })}
                />
                {t("common.enabled")}
              </label>
              <label className="flex items-start gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  className="mt-0.5"
                  checked={faqForm.manualOnly}
                  onChange={(event) => setFaqForm({ ...faqForm, manualOnly: event.target.checked })}
                />
                <span>
                  {t("automation.manualOnlyCheckbox")}
                  <span className="block text-[11px] text-slate-400">
                    {t("automation.manualOnlyHint")}
                  </span>
                </span>
              </label>
              <button
                type="submit"
                disabled={savingFaq}
                className="flex items-center gap-2 rounded-lg bg-[var(--color-action-primary-default)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-action-primary-hover)] disabled:opacity-50"
              >
                <Plus size={16} />
                {savingFaq
                  ? t("common.saving")
                  : editingFaqId
                  ? t("automation.updateFaq")
                  : t("automation.saveFaq")}
              </button>
            </form>
          </div>
        )}
        {tab === "automation" && (
          <div className="space-y-5">
            <div className="rounded-lg border p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-slate-800">{t("automation.aiStatus")}</p>
                  <p className="text-sm text-slate-600">
                    {aiStatus?.configured
                      ? t("automation.aiConfigured", {
                          provider: aiStatus.provider,
                          model: aiStatus.model ?? "",
                        })
                      : t("automation.aiNotConfigured")}
                  </p>
                </div>
                <StatusBadge status={aiStatus?.configured ? "Active" : "Disabled"} />
              </div>
              <p className="mt-2 text-xs text-slate-500">{t("automation.aiNote")}</p>
            </div>

            <div>
              <Textarea
                id="policies"
                label={t("automation.policies")}
                value={form.policies}
                onChange={(event) => setForm({ ...form, policies: event.target.value })}
                rows={4}
                placeholder={t("automation.policiesPlaceholder")}
                className="resize-y"
              />
              <p className="mt-1 text-xs text-slate-500">{t("automation.policiesWarning")}</p>
            </div>

            <div className="space-y-4 rounded-lg border p-4">
              <label className="flex items-start gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={form.automation.enabled}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      automation: { ...form.automation, enabled: event.target.checked },
                    })
                  }
                />
                <span>
                  {t("automation.enableBasic")}
                  <span className="block text-xs font-normal text-slate-500">
                    {t("automation.enableBasicHint")}
                  </span>
                </span>
              </label>

              <div className="space-y-2 border-t pt-4">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.automation.welcomeEnabled}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        automation: { ...form.automation, welcomeEnabled: event.target.checked },
                      })
                    }
                  />
                  {t("automation.welcomeEnabled")}
                </label>
                <Textarea
                  value={form.automation.welcomeMessage}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      automation: { ...form.automation, welcomeMessage: event.target.value },
                    })
                  }
                  rows={2}
                  aria-label={t("automation.welcomeEnabled")}
                  placeholder={t("automation.welcomePlaceholder")}
                  className="resize-y"
                />
              </div>

              <div className="space-y-2 border-t pt-4">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.automation.faqAutoReplyEnabled}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        automation: { ...form.automation, faqAutoReplyEnabled: event.target.checked },
                      })
                    }
                  />
                  {t("automation.faqAutoReply")}
                </label>
                <p className="text-xs text-slate-500">{t("automation.faqAutoReplyHint")}</p>
              </div>

              <div className="space-y-3 border-t pt-4">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.businessHours.enabled}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        businessHours: { ...form.businessHours, enabled: event.target.checked },
                      })
                    }
                  />
                  {t("automation.businessHoursEnabled")}
                </label>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="business-start" className="mb-1 block text-xs text-slate-600">
                      {t("automation.startTime")}
                    </label>
                    <Input
                      id="business-start"
                      label={t("automation.startTime")}
                      type="time"
                      value={form.businessHours.start}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          businessHours: { ...form.businessHours, start: event.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="business-end" className="mb-1 block text-xs text-slate-600">
                      {t("automation.endTime")}
                    </label>
                    <Input
                      id="business-end"
                      label={t("automation.endTime")}
                      type="time"
                      value={form.businessHours.end}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          businessHours: { ...form.businessHours, end: event.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="business-timezone" className="mb-1 block text-xs text-slate-600">
                      {t("automation.timezone")}
                    </label>
                    <Input
                      id="business-timezone"
                      label={t("automation.timezone")}
                      value={form.businessHours.timezone}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          businessHours: { ...form.businessHours, timezone: event.target.value },
                        })
                      }
                      placeholder="Asia/Yangon"
                    />
                  </div>
                </div>
                <Textarea
                  value={form.automation.businessHoursMessage}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      automation: { ...form.automation, businessHoursMessage: event.target.value },
                    })
                  }
                  rows={2}
                  aria-label={t("automation.businessHoursEnabled")}
                  placeholder={t("automation.businessHoursPlaceholder")}
                  className="resize-y"
                />
              </div>

              <div className="space-y-2 border-t pt-4">
                <label htmlFor="handover-message" className="block text-sm font-medium text-slate-700">
                  {t("automation.handoverMessage")}
                </label>
                <Textarea
                  id="handover-message"
                  label={t("automation.handoverMessage")}
                  value={form.automation.handoverMessage}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      automation: { ...form.automation, handoverMessage: event.target.value },
                    })
                  }
                  rows={2}
                  placeholder={t("automation.handoverPlaceholder")}
                  className="resize-y"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => void handleSaveSettings()}
                disabled={savingSettings}
                className="rounded-lg bg-[var(--color-action-primary-default)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-action-primary-hover)] disabled:opacity-50"
              >
                {savingSettings ? t("common.saving") : t("automation.saveSettings")}
              </button>
            </div>
          </div>
        )}
        {/* Kept mounted so pending import edits survive tab switches. */}
        <div className={tab === "import" ? "" : "hidden"}>
          <FaqBulkImport
            existingFaqs={faqs}
            aiStatus={aiStatus}
            onError={onError}
            onImported={handleFaqsImported}
          />
        </div>

        <div className="mt-5 flex justify-end">
          <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm">
            {t("common.close")}
          </button>
        </div>
      </div>
    </div>
  );
}
