// Firestore adapter for operator quick replies.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import type { QuickReplyRepository } from "../../application/messaging/ports";
import type { QuickReply } from "../../domain/messaging/entities";
import { MESSAGING_WORKSPACE_ID } from "../config";

const nowIso = () => new Date().toISOString();

export const firestoreQuickReplyRepository: QuickReplyRepository = {
  subscribeQuickReplies(onData, onError) {
    return onSnapshot(
      query(
        collection(db, "messageQuickReplies"),
        where("workspaceId", "==", MESSAGING_WORKSPACE_ID)
      ),
      (snapshot) => {
        const rows = snapshot.docs.map(
          (item) => ({ id: item.id, ...item.data() }) as QuickReply
        );
        rows.sort(
          (a, b) =>
            (a.category || "").localeCompare(b.category || "") ||
            (a.title || "").localeCompare(b.title || "")
        );
        onData(rows);
      },
      (error) => onError(error)
    );
  },

  async createQuickReply(input) {
    const timestamp = nowIso();
    await addDoc(collection(db, "messageQuickReplies"), {
      workspaceId: MESSAGING_WORKSPACE_ID,
      ...input,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  },

  async updateQuickReply(id, patch) {
    await updateDoc(doc(db, "messageQuickReplies", id), { ...patch, updatedAt: nowIso() });
  },

  async deleteQuickReply(id) {
    await deleteDoc(doc(db, "messageQuickReplies", id));
  },
};
