import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";
import { firebaseConfig } from "../firebaseConfig";

export const isFirebaseConfigured =
  !firebaseConfig.apiKey.startsWith("YOUR_") && !firebaseConfig.projectId.startsWith("YOUR_");

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// Firestore rejects `undefined` field values; this turns them into "field omitted".
export const db = initializeFirestore(app, { ignoreUndefinedProperties: true });
