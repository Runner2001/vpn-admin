// Firestore adapter for messaging automation/AI settings.

import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import type { MessagingSettingsRepository } from "../../application/messaging/ports";
import { DEFAULT_MESSAGING_SETTINGS } from "../../domain/messaging/constants";
import type { MessagingSettings } from "../../domain/messaging/entities";
import { MESSAGING_WORKSPACE_ID } from "../config";

const nowIso = () => new Date().toISOString();

export const firestoreMessagingSettingsRepository: MessagingSettingsRepository = {
  subscribeMessagingSettings(onData, onError) {
    return onSnapshot(
      doc(db, "messageSettings", MESSAGING_WORKSPACE_ID),
      (snapshot) => {
        const stored = (snapshot.data() || {}) as Partial<MessagingSettings>;
        onData({
          ...DEFAULT_MESSAGING_SETTINGS,
          ...stored,
          businessHours: { ...DEFAULT_MESSAGING_SETTINGS.businessHours, ...(stored.businessHours || {}) },
          automation: { ...DEFAULT_MESSAGING_SETTINGS.automation, ...(stored.automation || {}) },
        });
      },
      (error) => onError(error)
    );
  },

  async saveMessagingSettings(settings: MessagingSettings) {
    await setDoc(
      doc(db, "messageSettings", MESSAGING_WORKSPACE_ID),
      {
        ...settings,
        workspaceId: MESSAGING_WORKSPACE_ID,
        updatedAt: nowIso(),
      },
      { merge: true }
    );
  },
};
