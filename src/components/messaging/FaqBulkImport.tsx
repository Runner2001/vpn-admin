import { useMemo, useState } from "react";
import {
  ChevronUp,
  Pencil,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import type { AiStatus, Faq } from "../../types/messaging";
import {
  bulkCreateFaqs,
  messagingApi,
  type FaqImportInput,
} from "../../services/messaging";
import {
  FAQ_CATEGORY_HINTS,
  STARTER_FAQ_LIBRARY,
  type StarterFaq,
} from "../../data/faqStarterLibrary";
import {
  describeFaqWriteError,
  faqMatchKeys,
  validateFaqImportDraft,
} from "../../data/faqImportUtils";
import { AlertBanner } from "../ui/AlertBanner";

interface PendingFaq extends FaqImportInput {
  localId: string;
  number: string;
  manualOnly: boolean;
  include: boolean;
  expanded: boolean;
  aiGenerated: boolean;
  starter?: StarterFaq;
}

interface FaqBulkImportProps {
  existingFaqs: Faq[];
  aiStatus: AiStatus | null;
  onError: (message: string) => void;
  onImported: (message: string) => void;
}

let localIdCounter = 0;
function nextLocalId(prefix: string): string {
  localIdCounter += 1;
  return `${prefix}-${Date.now()}-${localIdCounter}`;
}

function starterDraft(item: StarterFaq): PendingFaq {
  return {
    localId: `starter-${item.sourceKey}`,
    number: item.number,
    sourceKey: item.sourceKey,
    question: item.question,
    questionMy: item.questionMy,
    answer: item.answer,
    answerMy: item.answerMy,
    category: item.category,
    keywords: item.keywords,
    manualOnly: Boolean(item.manualOnly),
    include: true,
    expanded: false,
    aiGenerated: false,
    starter: item,
  };
}

function makeStarterPending(): PendingFaq[] {
  return STARTER_FAQ_LIBRARY.map(starterDraft);
}

export function FaqBulkImport({
  existingFaqs,
  aiStatus,
  onError,
  onImported,
}: FaqBulkImportProps) {
  const [pending, setPending] = useState<PendingFaq[]>(makeStarterPending);
  const [saving, setSaving] = useState(false);
  const [aiBusyId, setAiBusyId] = useState<string | null>(null);
  const [generatingNew, setGeneratingNew] = useState(false);
  const [aiTopic, setAiTopic] = useState("");
  const [aiCategory, setAiCategory] = useState(FAQ_CATEGORY_HINTS[0]);
  const [localError, setLocalError] = useState("");
  const [localInfo, setLocalInfo] = useState("");

  const aiConfigured = Boolean(aiStatus?.configured);

  const existingKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const faq of existingFaqs) {
      for (const key of faqMatchKeys(faq)) keys.add(key);
    }
    return keys;
  }, [existingFaqs]);

  const duplicateMap = useMemo(() => {
    const map = new Map<string, string>();
    const pendingSeen = new Set<string>();
    for (const item of pending) {
      const keys = faqMatchKeys(item);
      let reason = "";
      if (keys.some((key) => existingKeys.has(key))) {
        reason = "Already exists in Business FAQs — skipped";
      } else if (keys.some((key) => pendingSeen.has(key))) {
        reason = "Duplicate of another pending FAQ — skipped";
      } else if (item.include) {
        for (const key of keys) pendingSeen.add(key);
      }
      map.set(item.localId, reason);
    }
    return map;
  }, [pending, existingKeys]);

  const selectedItems = useMemo(
    () => pending.filter((item) => item.include && !duplicateMap.get(item.localId)),
    [pending, duplicateMap]
  );
  const duplicateCount = pending.filter((item) => duplicateMap.get(item.localId)).length;

  function clearFeedback() {
    setLocalError("");
    setLocalInfo("");
    onError("");
  }

  function updateItem(localId: string, patch: Partial<PendingFaq>) {
    setPending((items) =>
      items.map((item) => (item.localId === localId ? { ...item, ...patch } : item))
    );
  }

  function handleResetLibrary() {
    if (
      !window.confirm(
        "Reset the pending list to the 14 starter FAQs? Unsaved edits and AI drafts will be discarded. Nothing already saved in Business FAQs is affected."
      )
    ) {
      return;
    }
    clearFeedback();
    setPending(makeStarterPending());
    setLocalInfo("Pending list reset to the starter library. Nothing was saved.");
  }

  function handleRemove(localId: string) {
    clearFeedback();
    setPending((items) => items.filter((item) => item.localId !== localId));
  }

  function handleRestoreStarter(localId: string) {
    clearFeedback();
    setPending((items) =>
      items.map((item) => {
        if (item.localId !== localId || !item.starter) return item;
        return {
          ...item,
          question: item.starter.question,
          questionMy: item.starter.questionMy,
          answer: item.starter.answer,
          answerMy: item.starter.answerMy,
          category: item.starter.category,
          keywords: item.starter.keywords,
          manualOnly: Boolean(item.starter.manualOnly),
          aiGenerated: false,
        };
      })
    );
  }

  async function handleRegenerate(item: PendingFaq) {
    if (!aiConfigured) {
      const message =
        "AI is not configured. Add AI_API_KEY in Vercel Environment Variables to regenerate FAQ text.";
      setLocalError(message);
      onError(message);
      return;
    }
    clearFeedback();
    setAiBusyId(item.localId);
    try {
      const { faq, model } = await messagingApi.generateFaqDraft({
        topic: item.question,
        category: item.category || "General",
        current: {
          question: item.question,
          questionMy: item.questionMy,
          answer: item.answer,
          answerMy: item.answerMy,
          keywords: item.keywords,
        },
      });
      updateItem(item.localId, {
        question: faq.question,
        questionMy: faq.questionMy,
        answer: faq.answer,
        answerMy: faq.answerMy,
        category: faq.category || item.category || "General",
        keywords: faq.keywords || item.keywords || "",
        manualOnly: Boolean(faq.manualOnly || item.manualOnly || item.starter?.manualOnly),
        aiGenerated: true,
      });
      setLocalInfo(
        `Draft regenerated with ${model}. Review and edit before saving — nothing has been saved yet.`
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not regenerate the FAQ draft.";
      setLocalError(message);
      onError(message);
    } finally {
      setAiBusyId(null);
    }
  }

  async function handleGenerateNew() {
    const topic = aiTopic.trim();
    if (!topic) {
      const message = "Enter a topic or question for the new FAQ.";
      setLocalError(message);
      onError(message);
      return;
    }
    if (!aiConfigured) {
      const message =
        "AI is not configured. Add AI_API_KEY in Vercel Environment Variables to generate FAQ drafts.";
      setLocalError(message);
      onError(message);
      return;
    }
    clearFeedback();
    setGeneratingNew(true);
    try {
      const { faq, model } = await messagingApi.generateFaqDraft({
        topic,
        category: aiCategory || "General",
      });
      const newItem: PendingFaq = {
        localId: nextLocalId("ai"),
        number: "AI",
        question: faq.question,
        questionMy: faq.questionMy,
        answer: faq.answer,
        answerMy: faq.answerMy,
        category: faq.category || aiCategory || "General",
        keywords: faq.keywords || "",
        manualOnly: Boolean(faq.manualOnly),
        include: true,
        expanded: true,
        aiGenerated: true,
      };
      setPending((items) => [...items, newItem]);
      setAiTopic("");
      setLocalInfo(
        `New FAQ draft generated with ${model}. Review and edit it below before saving — nothing has been saved yet.`
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not generate the FAQ draft.";
      setLocalError(message);
      onError(message);
    } finally {
      setGeneratingNew(false);
    }
  }

  async function handleSave() {
    clearFeedback();
    if (!selectedItems.length) {
      const message =
        pending.length && duplicateCount === pending.length
          ? "No FAQs were saved: every pending entry already exists in Business FAQs."
          : "Select at least one FAQ to save.";
      setLocalError(message);
      onError(message);
      return;
    }
    for (const item of selectedItems) {
      const validationError = validateFaqImportDraft(item);
      if (validationError) {
        const message = `FAQ ${item.number}: ${validationError}`;
        setLocalError(message);
        onError(message);
        return;
      }
    }

    setSaving(true);
    try {
      const result = await bulkCreateFaqs(
        selectedItems.map((item) => ({
          question: item.question,
          questionMy: item.questionMy,
          answer: item.answer,
          answerMy: item.answerMy,
          category: item.category,
          keywords: item.keywords,
          manualOnly: Boolean(item.manualOnly || item.starter?.manualOnly),
          sourceKey: item.sourceKey,
        }))
      );
      if (result.saved > 0) {
        const skippedNote = result.skippedDuplicates.length
          ? ` ${result.skippedDuplicates.length} duplicate${result.skippedDuplicates.length === 1 ? "" : "s"} skipped.`
          : "";
        const message = `Saved ${result.saved} FAQ${result.saved === 1 ? "" : "s"} as disabled drafts in messageFaqs.${skippedNote} Enable each FAQ in Business FAQs to approve it.`;
        setPending(makeStarterPending());
        onImported(message);
        return;
      }
      const skippedNote = result.skippedDuplicates.length
        ? ` ${result.skippedDuplicates.length} duplicate${result.skippedDuplicates.length === 1 ? "" : "s"} were skipped.`
        : "";
      setLocalInfo(
        `No new FAQs were saved: every selected entry already exists in messageFaqs.${skippedNote}`
      );
    } catch (error: unknown) {
      const message = describeFaqWriteError(error);
      setLocalError(message);
      onError(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-medium text-slate-800">Bulk import starter FAQs</p>
            <p className="mt-1 text-xs text-slate-500">
              All 14 bilingual starter FAQs are loaded below for preview and editing. Nothing is
              written to Firestore until you click Save. Imported FAQs are saved disabled in{" "}
              <code className="rounded bg-gray-100 px-1">messageFaqs</code> and appear in Business
              FAQs, where you can edit, enable, or delete them.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetLibrary}
            disabled={saving}
            className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <RotateCcw size={14} />
            Reset pending list
          </button>
        </div>

        <div className="mt-4 rounded-lg border bg-slate-50 p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <Sparkles size={14} />
            Generate a new FAQ draft with AI (optional)
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {aiConfigured
              ? `AI provider: ${aiStatus?.provider} · ${aiStatus?.model}. Generated text is only a draft until you review and save it.`
              : "AI is not configured in Vercel Environment Variables. You can still import and edit the 14 starter FAQs below."}
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_170px_auto]">
            <input
              value={aiTopic}
              onChange={(event) => setAiTopic(event.target.value)}
              placeholder="Topic or question, e.g. Can I use VPN on two phones?"
              aria-label="Topic for AI-generated FAQ"
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={aiCategory}
              onChange={(event) => setAiCategory(event.target.value)}
              aria-label="Category for AI-generated FAQ"
              className="w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            >
              {FAQ_CATEGORY_HINTS.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void handleGenerateNew()}
              disabled={generatingNew || !aiConfigured || saving}
              title={!aiConfigured ? "AI is not configured" : undefined}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Sparkles size={14} />
              {generatingNew ? "Generating..." : "Generate draft"}
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {localError && (
          <AlertBanner type="error" message={localError} onDismiss={() => setLocalError("")} />
        )}
        {localInfo && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">
            {localInfo}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          {pending.length} pending · {selectedItems.length} selected
          {duplicateCount > 0 ? ` · ${duplicateCount} duplicate${duplicateCount === 1 ? "" : "s"}` : ""}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              clearFeedback();
              setPending((items) => items.map((item) => ({ ...item, include: true })));
            }}
            disabled={saving}
            className="rounded-lg border px-2.5 py-1 text-xs text-slate-600 hover:bg-gray-50 disabled:opacity-50"
          >
            Select all
          </button>
          <button
            type="button"
            onClick={() => {
              clearFeedback();
              setPending((items) => items.map((item) => ({ ...item, include: false })));
            }}
            disabled={saving}
            className="rounded-lg border px-2.5 py-1 text-xs text-slate-600 hover:bg-gray-50 disabled:opacity-50"
          >
            Clear selection
          </button>
        </div>
      </div>

      <datalist id="faq-bulk-category-options">
        {FAQ_CATEGORY_HINTS.map((category) => (
          <option key={category} value={category} />
        ))}
      </datalist>

      <div className="max-h-[52vh] space-y-2 overflow-y-auto pr-1">
        {pending.length === 0 ? (
          <div className="rounded-lg border bg-gray-50 p-4 text-xs text-slate-500">
            No pending FAQs. Use &ldquo;Reset pending list&rdquo; to load the starter library or
            generate a draft with AI.
          </div>
        ) : (
          pending.map((item) => {
            const duplicateReason = duplicateMap.get(item.localId) || "";
            const isDuplicate = Boolean(duplicateReason);
            const aiBusy = aiBusyId === item.localId;
            return (
              <div
                key={item.localId}
                className={`rounded-lg border p-3 ${isDuplicate ? "border-amber-200 bg-amber-50/60" : "bg-white"}`}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={item.include && !isDuplicate}
                    disabled={isDuplicate || saving}
                    onChange={(event) =>
                      updateItem(item.localId, { include: event.target.checked })
                    }
                    aria-label={`Include FAQ ${item.number}`}
                    className="mt-1"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        FAQ {item.number}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                        {item.category || "General"}
                      </span>
                      {item.manualOnly && (
                        <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-medium text-red-700">
                          Manual only — never auto-send
                        </span>
                      )}
                      {item.aiGenerated && (
                        <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-medium text-purple-700">
                          AI draft — review before saving
                        </span>
                      )}
                      {isDuplicate && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                          {duplicateReason}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 space-y-1">
                      <p className="text-sm font-medium text-slate-800">
                        <span className="mr-1 text-[10px] font-semibold uppercase text-slate-400">EN</span>
                        {item.question}
                      </p>
                      <p className="text-sm text-slate-700">
                        <span className="mr-1 text-[10px] font-semibold uppercase text-slate-400">MY</span>
                        {item.questionMy}
                      </p>
                    </div>

                    {item.expanded ? (
                      <div className="mt-3 space-y-3 rounded-lg border bg-slate-50 p-3">
                        <div>
                          <label
                            htmlFor={`faq-en-q-${item.localId}`}
                            className="mb-1 block text-xs font-medium text-slate-600"
                          >
                            Question (English)
                          </label>
                          <input
                            id={`faq-en-q-${item.localId}`}
                            value={item.question}
                            onChange={(event) =>
                              updateItem(item.localId, { question: event.target.value })
                            }
                            className="w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`faq-my-q-${item.localId}`}
                            className="mb-1 block text-xs font-medium text-slate-600"
                          >
                            Question (Myanmar)
                          </label>
                          <input
                            id={`faq-my-q-${item.localId}`}
                            value={item.questionMy || ""}
                            onChange={(event) =>
                              updateItem(item.localId, { questionMy: event.target.value })
                            }
                            className="w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`faq-en-a-${item.localId}`}
                            className="mb-1 block text-xs font-medium text-slate-600"
                          >
                            Answer (English)
                          </label>
                          <textarea
                            id={`faq-en-a-${item.localId}`}
                            value={item.answer}
                            onChange={(event) =>
                              updateItem(item.localId, { answer: event.target.value })
                            }
                            rows={4}
                            className="w-full resize-y rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`faq-my-a-${item.localId}`}
                            className="mb-1 block text-xs font-medium text-slate-600"
                          >
                            Answer (Myanmar)
                          </label>
                          <textarea
                            id={`faq-my-a-${item.localId}`}
                            value={item.answerMy || ""}
                            onChange={(event) =>
                              updateItem(item.localId, { answerMy: event.target.value })
                            }
                            rows={4}
                            className="w-full resize-y rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`faq-cat-${item.localId}`}
                              className="mb-1 block text-xs font-medium text-slate-600"
                            >
                              Category
                            </label>
                            <input
                              id={`faq-cat-${item.localId}`}
                              list="faq-bulk-category-options"
                              value={item.category || ""}
                              onChange={(event) =>
                                updateItem(item.localId, { category: event.target.value })
                              }
                              className="w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`faq-kw-${item.localId}`}
                              className="mb-1 block text-xs font-medium text-slate-600"
                            >
                              Keyword triggers (English + Myanmar, comma-separated)
                            </label>
                            <input
                              id={`faq-kw-${item.localId}`}
                              value={item.keywords || ""}
                              onChange={(event) =>
                                updateItem(item.localId, { keywords: event.target.value })
                              }
                              className="w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>
                        <label className="flex items-start gap-2 text-xs text-slate-600">
                          <input
                            type="checkbox"
                            className="mt-0.5"
                            checked={item.manualOnly}
                            onChange={(event) =>
                              updateItem(item.localId, { manualOnly: event.target.checked })
                            }
                          />
                          <span>
                            Manual only — never auto-reply from keyword automation
                            <span className="block text-[11px] text-slate-400">
                              Required for payment verification, delivery, and checkout-completed
                              answers.
                            </span>
                          </span>
                        </label>
                      </div>
                    ) : (
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <div className="rounded border bg-gray-50 p-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                            Answer (English)
                          </p>
                          <p className="mt-1 max-h-28 overflow-y-auto whitespace-pre-wrap text-xs text-slate-600">
                            {item.answer}
                          </p>
                        </div>
                        <div className="rounded border bg-gray-50 p-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                            Answer (Myanmar)
                          </p>
                          <p className="mt-1 max-h-28 overflow-y-auto whitespace-pre-wrap text-xs text-slate-600">
                            {item.answerMy}
                          </p>
                        </div>
                      </div>
                    )}

                    <p className="mt-2 break-words text-[11px] text-slate-400">
                      Keywords: {item.keywords || "(none)"}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateItem(item.localId, { expanded: !item.expanded })}
                        disabled={saving}
                        className="flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-gray-50 disabled:opacity-50"
                      >
                        {item.expanded ? <ChevronUp size={12} /> : <Pencil size={12} />}
                        {item.expanded ? "Done editing" : "Edit"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRegenerate(item)}
                        disabled={saving || aiBusy || !aiConfigured}
                        title={!aiConfigured ? "AI is not configured" : "Regenerate this draft with AI"}
                        className="flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <RefreshCw size={12} className={aiBusy ? "animate-spin" : ""} />
                        {aiBusy ? "Generating..." : "Regenerate with AI"}
                      </button>
                      {item.starter && (
                        <button
                          type="button"
                          onClick={() => handleRestoreStarter(item.localId)}
                          disabled={saving}
                          className="flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-gray-50 disabled:opacity-50"
                        >
                          <RotateCcw size={12} />
                          Restore starter text
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemove(item.localId)}
                        disabled={saving}
                        className="flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 size={12} />
                        Remove from pending
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="max-w-md text-xs text-slate-500">
          Saving writes one atomic batch to <code className="rounded bg-gray-100 px-1">messageFaqs</code>.
          If any write fails, nothing is saved. Saved FAQs start disabled until you enable them in
          Business FAQs.
        </p>
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={saving || selectedItems.length === 0}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Upload size={15} />
          {saving
            ? "Saving..."
            : `Save ${selectedItems.length} FAQ${selectedItems.length === 1 ? "" : "s"} as disabled drafts`}
        </button>
      </div>
    </div>
  );
}
