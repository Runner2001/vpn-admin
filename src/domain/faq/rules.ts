// Pure FAQ domain rules: normalization, duplicate detection, and validation.
// No React, Firebase, or API imports belong in this file.

export function normalizeFaqMatch(value?: string | null): string {
  return String(value || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export interface FaqMatchInput {
  question?: string;
  questionMy?: string;
  category?: string;
  sourceKey?: string;
}

// Stable duplicate keys for a FAQ: starter source key, English question +
// category, and Myanmar question + category (when present).
export function faqMatchKeys(faq: FaqMatchInput): string[] {
  const keys: string[] = [];
  const sourceKey = normalizeFaqMatch(faq.sourceKey);
  if (sourceKey) keys.push(`source:${sourceKey}`);
  const category = normalizeFaqMatch(faq.category) || "general";
  const question = normalizeFaqMatch(faq.question);
  if (question) keys.push(`question:${question}|${category}`);
  const questionMy = normalizeFaqMatch(faq.questionMy);
  if (questionMy) keys.push(`question-my:${questionMy}|${category}`);
  return keys;
}

export function findDuplicateFaqKey(
  candidate: FaqMatchInput,
  existing: FaqMatchInput[]
): string | null {
  const existingKeys = new Set<string>();
  for (const faq of existing) {
    for (const key of faqMatchKeys(faq)) existingKeys.add(key);
  }
  for (const key of faqMatchKeys(candidate)) {
    if (existingKeys.has(key)) return key;
  }
  return null;
}

// Splits incoming drafts into unique entries and duplicates. Duplicate
// detection includes both existing records and earlier drafts in the same
// batch, so repeated imports never create duplicate FAQ entries.
export function dedupeFaqImports<T extends FaqMatchInput>(
  existing: FaqMatchInput[],
  drafts: T[]
): { unique: T[]; skipped: T[] } {
  const seen = new Set<string>();
  for (const faq of existing) {
    for (const key of faqMatchKeys(faq)) seen.add(key);
  }

  const unique: T[] = [];
  const skipped: T[] = [];
  for (const draft of drafts) {
    const keys = faqMatchKeys(draft);
    if (keys.some((key) => seen.has(key))) {
      skipped.push(draft);
      continue;
    }
    for (const key of keys) seen.add(key);
    unique.push(draft);
  }
  return { unique, skipped };
}

export interface FaqImportDraft {
  question?: string;
  questionMy?: string;
  answer?: string;
  answerMy?: string;
  category?: string;
}

// Bulk import preserves both languages, so all four question/answer fields
// must be present before an entry can be saved.
export function validateFaqImportDraft(draft: FaqImportDraft): string {
  if (!String(draft.question || "").trim()) return "English question is required.";
  if (!String(draft.questionMy || "").trim()) return "Myanmar question is required.";
  if (!String(draft.answer || "").trim()) return "English answer is required.";
  if (!String(draft.answerMy || "").trim()) return "Myanmar answer is required.";
  return "";
}
