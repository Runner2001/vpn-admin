// FAQ domain entities. Framework-agnostic shapes used by the FAQ use cases,
// repository port, and presentation layer.

export interface Faq {
  id: string;
  workspaceId?: string;
  /** English question (existing primary field). */
  question: string;
  /** English answer (existing primary field). */
  answer: string;
  /** Myanmar question (optional for backwards compatibility). */
  questionMy?: string;
  /** Myanmar answer (optional for backwards compatibility). */
  answerMy?: string;
  category: string;
  /** Comma-separated English and Myanmar keyword triggers. */
  keywords?: string;
  enabled: boolean;
  /** Excluded from keyword auto-replies; send manually only. */
  manualOnly?: boolean;
  /** Stable starter-library key used for idempotent bulk import. */
  sourceKey?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface FaqDraftCurrent {
  question?: string;
  questionMy?: string;
  answer?: string;
  answerMy?: string;
  keywords?: string;
}

export interface FaqDraftSuggestion {
  question: string;
  questionMy: string;
  answer: string;
  answerMy: string;
  category: string;
  keywords: string;
  manualOnly: boolean;
}

export interface FaqDraftRequest {
  topic?: string;
  category?: string;
  current?: FaqDraftCurrent;
}

export interface FaqDraftResult {
  faq: FaqDraftSuggestion;
  model: string;
}

export interface CreateFaqInput {
  question: string;
  questionMy?: string;
  answer: string;
  answerMy?: string;
  category: string;
  keywords?: string;
  enabled: boolean;
  manualOnly?: boolean;
}

export type UpdateFaqPatch = Partial<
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
>;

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

/** Normalized, validated FAQ ready to be persisted by a bulk import. */
export interface FaqImportRecord {
  question: string;
  questionMy: string;
  answer: string;
  answerMy: string;
  category: string;
  keywords: string;
  manualOnly: boolean;
  sourceKey?: string;
  enabled: boolean;
}

export interface FaqBulkImportResult {
  saved: number;
  skippedDuplicates: string[];
  savedQuestions: string[];
}
