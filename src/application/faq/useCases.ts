// FAQ application use cases. Business rules live in the domain layer; all
// persistence and AI calls go through the ports.

import type {
  CreateFaqInput,
  Faq,
  FaqBulkImportResult,
  FaqDraftRequest,
  FaqDraftResult,
  FaqImportInput,
  FaqImportRecord,
  UpdateFaqPatch,
} from "../../domain/faq/entities";
import { FAQ_LIBRARY_MANUAL_ONLY_SOURCE_KEYS } from "../../domain/faq/library";
import { dedupeFaqImports, validateFaqImportDraft } from "../../domain/faq/rules";
import type { FaqDraftGenerator, FaqRepository, FaqUseCases } from "./ports";

export async function createFaq(repository: FaqRepository, input: CreateFaqInput): Promise<void> {
  return repository.create(input);
}

export async function updateFaq(
  repository: FaqRepository,
  id: string,
  patch: UpdateFaqPatch
): Promise<void> {
  return repository.update(id, patch);
}

export async function deleteFaq(repository: FaqRepository, id: string): Promise<void> {
  return repository.remove(id);
}

export async function toggleFaqEnabled(
  repository: FaqRepository,
  faq: Pick<Faq, "id" | "enabled">
): Promise<void> {
  return repository.update(faq.id, { enabled: !faq.enabled });
}

// Validates and normalizes reviewed FAQ drafts, reloads existing FAQs
// immediately before writing to re-check duplicates, and persists the unique
// entries as one atomic batch (always disabled drafts).
export async function importFaqs(
  repository: FaqRepository,
  drafts: FaqImportInput[]
): Promise<FaqBulkImportResult> {
  const cleaned: FaqImportRecord[] = [];

  for (const draft of drafts) {
    const validationError = validateFaqImportDraft(draft);
    if (validationError) throw new Error(validationError);
    const sourceKey = String(draft.sourceKey || "").trim() || undefined;
    const manualOnly = Boolean(
      draft.manualOnly || (sourceKey && FAQ_LIBRARY_MANUAL_ONLY_SOURCE_KEYS.has(sourceKey))
    );
    cleaned.push({
      question: String(draft.question).trim(),
      questionMy: String(draft.questionMy).trim(),
      answer: String(draft.answer).trim(),
      answerMy: String(draft.answerMy).trim(),
      category: String(draft.category || "").trim() || "General",
      keywords: String(draft.keywords || "").trim(),
      manualOnly,
      sourceKey,
      // Imported FAQs always start disabled until an admin approves them.
      enabled: false,
    });
  }

  if (!cleaned.length) {
    return { saved: 0, skippedDuplicates: [], savedQuestions: [] };
  }

  const existing = await repository.list();
  const { unique, skipped } = dedupeFaqImports(existing, cleaned);
  const skippedDuplicates = skipped.map((draft) => draft.question);

  if (unique.length > 0) {
    await repository.createBatch(unique);
  }

  return {
    saved: unique.length,
    skippedDuplicates,
    savedQuestions: unique.map((draft) => draft.question),
  };
}

export async function generateFaqDraft(
  generator: FaqDraftGenerator,
  input: FaqDraftRequest
): Promise<FaqDraftResult> {
  return generator.generate(input);
}

export function createFaqUseCases(
  repository: FaqRepository,
  draftGenerator: FaqDraftGenerator
): FaqUseCases {
  return {
    subscribeFaqs: (onData, onError) => repository.subscribe(onData, onError),
    createFaq: (input) => createFaq(repository, input),
    updateFaq: (id, patch) => updateFaq(repository, id, patch),
    deleteFaq: (id) => deleteFaq(repository, id),
    toggleFaqEnabled: (faq) => toggleFaqEnabled(repository, faq),
    importFaqs: (drafts) => importFaqs(repository, drafts),
    generateFaqDraft: (input) => generateFaqDraft(draftGenerator, input),
  };
}
