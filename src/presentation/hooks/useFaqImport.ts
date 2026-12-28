// Presentation hook for the FAQ bulk-import workflow. UI components render
// from this state and dispatch these actions; validation/dedupe rules come
// from the domain layer and persistence goes through FAQ application use cases.

import { useMemo, useState } from "react";
import { describeFaqWriteError } from "../../application/faq/errors";
import type { Faq, FaqImportInput } from "../../domain/faq/entities";
import {
  FAQ_CATEGORY_HINTS,
  STARTER_FAQ_LIBRARY,
  type StarterFaq,
} from "../../domain/faq/library";
import { faqMatchKeys, validateFaqImportDraft } from "../../domain/faq/rules";
import type { AiStatus } from "../../domain/messaging/entities";
import { bulkCreateFaqs, generateFaqDraft } from "../../services/messaging";

export interface PendingFaq extends FaqImportInput {
  localId: string;
  number: string;
  manualOnly: boolean;
  include: boolean;
  expanded: boolean;
  aiGenerated: boolean;
  starter?: StarterFaq;
}

export interface UseFaqImportParams {
  existingFaqs: Faq[];
  aiStatus: AiStatus | null;
  onError: (message: string) => void;
  onImported: (message: string) => void;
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

let localIdCounter = 0;
function nextLocalId(prefix: string): string {
  localIdCounter += 1;
  return `${prefix}-${Date.now()}-${localIdCounter}`;
}

export function useFaqImport({
  existingFaqs,
  aiStatus,
  onError,
  onImported,
}: UseFaqImportParams) {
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

  function handleSelectAll() {
    clearFeedback();
    setPending((items) => items.map((item) => ({ ...item, include: true })));
  }

  function handleClearSelection() {
    clearFeedback();
    setPending((items) => items.map((item) => ({ ...item, include: false })));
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
      const { faq, model } = await generateFaqDraft({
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
      const { faq, model } = await generateFaqDraft({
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

  return {
    pending,
    saving,
    aiBusyId,
    generatingNew,
    aiTopic,
    setAiTopic,
    aiCategory,
    setAiCategory,
    localError,
    localInfo,
    aiConfigured,
    duplicateMap,
    selectedItems,
    duplicateCount,
    dismissError: () => setLocalError(""),
    dismissInfo: () => setLocalInfo(""),
    updateItem,
    handleSelectAll,
    handleClearSelection,
    handleResetLibrary,
    handleRemove,
    handleRestoreStarter,
    handleRegenerate,
    handleGenerateNew,
    handleSave,
  };
}
