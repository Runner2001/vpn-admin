// Application ports for the FAQ module. Infrastructure adapters implement
// these interfaces; use cases depend only on the ports.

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

export type Unsubscribe = () => void;

export interface FaqRepository {
  subscribe(onData: (faqs: Faq[]) => void, onError: (error: Error) => void): Unsubscribe;
  list(): Promise<Faq[]>;
  create(input: CreateFaqInput): Promise<void>;
  update(id: string, patch: UpdateFaqPatch): Promise<void>;
  remove(id: string): Promise<void>;
  createBatch(records: FaqImportRecord[]): Promise<void>;
}

export interface FaqDraftGenerator {
  generate(input: FaqDraftRequest): Promise<FaqDraftResult>;
}

export interface FaqUseCases {
  subscribeFaqs(onData: (faqs: Faq[]) => void, onError: (error: Error) => void): Unsubscribe;
  createFaq(input: CreateFaqInput): Promise<void>;
  updateFaq(id: string, patch: UpdateFaqPatch): Promise<void>;
  deleteFaq(id: string): Promise<void>;
  toggleFaqEnabled(faq: Pick<Faq, "id" | "enabled">): Promise<void>;
  importFaqs(drafts: FaqImportInput[]): Promise<FaqBulkImportResult>;
  generateFaqDraft(input: FaqDraftRequest): Promise<FaqDraftResult>;
}
