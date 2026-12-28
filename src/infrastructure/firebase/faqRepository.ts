// Firestore adapter for the FAQ repository port. Contains persistence only;
// validation, deduplication, and safety rules live in domain/application.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import type { FaqRepository } from "../../application/faq/ports";
import type {
  CreateFaqInput,
  Faq,
  FaqImportRecord,
  UpdateFaqPatch,
} from "../../domain/faq/entities";
import { MESSAGING_WORKSPACE_ID } from "../config";

const nowIso = () => new Date().toISOString();
const faqsCollection = () => collection(db, "messageFaqs");

function toFaq(id: string, data: unknown): Faq {
  return { id, ...(data as Omit<Faq, "id">) } as Faq;
}

function sortFaqs(rows: Faq[]): Faq[] {
  return rows.sort(
    (a, b) => (a.category || "").localeCompare(b.category || "") || (a.question || "").localeCompare(b.question || "")
  );
}

function faqPayload(input: CreateFaqInput, timestamp: string): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    workspaceId: MESSAGING_WORKSPACE_ID,
    question: input.question,
    answer: input.answer,
    category: input.category,
    keywords: input.keywords || "",
    enabled: input.enabled,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  const questionMy = String(input.questionMy || "").trim();
  const answerMy = String(input.answerMy || "").trim();
  if (questionMy) payload.questionMy = questionMy;
  if (answerMy) payload.answerMy = answerMy;
  if (input.manualOnly) payload.manualOnly = true;
  return payload;
}

function importRecordPayload(record: FaqImportRecord, timestamp: string): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    workspaceId: MESSAGING_WORKSPACE_ID,
    question: record.question,
    answer: record.answer,
    category: record.category,
    keywords: record.keywords,
    enabled: record.enabled,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  if (record.questionMy) payload.questionMy = record.questionMy;
  if (record.answerMy) payload.answerMy = record.answerMy;
  if (record.manualOnly) payload.manualOnly = true;
  if (record.sourceKey) payload.sourceKey = record.sourceKey;
  return payload;
}

export const firestoreFaqRepository: FaqRepository = {
  subscribe(onData, onError) {
    return onSnapshot(
      query(faqsCollection(), where("workspaceId", "==", MESSAGING_WORKSPACE_ID)),
      (snapshot) => {
        const rows = snapshot.docs.map((item) => toFaq(item.id, item.data()));
        onData(sortFaqs(rows));
      },
      (error) => onError(error)
    );
  },

  async list() {
    const snapshot = await getDocs(
      query(faqsCollection(), where("workspaceId", "==", MESSAGING_WORKSPACE_ID))
    );
    return snapshot.docs.map((item) => toFaq(item.id, item.data()));
  },

  async create(input) {
    const timestamp = nowIso();
    await addDoc(faqsCollection(), faqPayload(input, timestamp));
  },

  async update(id, patch: UpdateFaqPatch) {
    await updateDoc(doc(db, "messageFaqs", id), { ...patch, updatedAt: nowIso() });
  },

  async remove(id) {
    await deleteDoc(doc(db, "messageFaqs", id));
  },

  async createBatch(records) {
    if (!records.length) return;
    const batch = writeBatch(db);
    const timestamp = nowIso();
    for (const record of records) {
      batch.set(doc(faqsCollection()), importRecordPayload(record, timestamp));
    }
    await batch.commit();
  },
};
