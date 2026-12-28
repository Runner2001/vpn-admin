// Firestore adapter for conversation, contact, channel, and message data.

import {
  collection,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import type { ConversationRepository } from "../../application/messaging/ports";
import type {
  MessageChannel,
  MessageContact,
  MessageConversation,
  MessageRecord,
} from "../../domain/messaging/entities";
import { MESSAGING_WORKSPACE_ID } from "../config";

const nowIso = () => new Date().toISOString();

function sortMessages(list: MessageRecord[]): MessageRecord[] {
  return list.sort((a, b) => {
    const left = Date.parse(a.platformTimestamp || a.createdAt || "") || 0;
    const right = Date.parse(b.platformTimestamp || b.createdAt || "") || 0;
    if (left !== right) return left - right;
    return (Date.parse(a.createdAt || "") || 0) - (Date.parse(b.createdAt || "") || 0);
  });
}

export const firestoreConversationRepository: ConversationRepository = {
  subscribeConversations(onData, onError) {
    return onSnapshot(
      query(
        collection(db, "messageConversations"),
        where("workspaceId", "==", MESSAGING_WORKSPACE_ID)
      ),
      (snapshot) => {
        const rows = snapshot.docs.map(
          (item) => ({ id: item.id, ...item.data() }) as MessageConversation
        );
        rows.sort(
          (a, b) =>
            (Date.parse(b.lastMessageAt || b.updatedAt || "") || 0) -
            (Date.parse(a.lastMessageAt || a.updatedAt || "") || 0)
        );
        onData(rows);
      },
      (error) => onError(error)
    );
  },

  subscribeContacts(onData, onError) {
    return onSnapshot(
      query(collection(db, "messageContacts"), where("workspaceId", "==", MESSAGING_WORKSPACE_ID)),
      (snapshot) =>
        onData(
          snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as MessageContact)
        ),
      (error) => onError(error)
    );
  },

  subscribeChannels(onData, onError) {
    return onSnapshot(
      query(collection(db, "messageChannels"), where("workspaceId", "==", MESSAGING_WORKSPACE_ID)),
      (snapshot) =>
        onData(
          snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as MessageChannel)
        ),
      (error) => onError(error)
    );
  },

  subscribeMessages(conversationId, onData, onError) {
    return onSnapshot(
      query(
        collection(db, "messageMessages"),
        where("conversationId", "==", conversationId)
      ),
      (snapshot) => {
        const rows = snapshot.docs
          .map((item) => ({ id: item.id, ...item.data() }) as MessageRecord)
          .filter((item) => (item.workspaceId || MESSAGING_WORKSPACE_ID) === MESSAGING_WORKSPACE_ID);
        onData(sortMessages(rows));
      },
      (error) => onError(error)
    );
  },

  async markConversationRead(conversationId) {
    await updateDoc(doc(db, "messageConversations", conversationId), {
      unreadCount: 0,
      updatedAt: nowIso(),
    });
  },

  async updateConversationMetadata(conversationId, patch) {
    const clean: Record<string, unknown> = { updatedAt: nowIso() };
    if (patch.status !== undefined) clean.status = patch.status;
    if (patch.category !== undefined) clean.category = patch.category;
    if (patch.notes !== undefined) clean.notes = patch.notes;
    await updateDoc(doc(db, "messageConversations", conversationId), clean);
  },

  async linkContactToCustomer(contactId, customerId) {
    await updateDoc(doc(db, "messageContacts", contactId), {
      linkedCustomerId: customerId,
      updatedAt: nowIso(),
    });
  },
};
