import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { auth } from "../../lib/firebase";

export function verifySetupCode(code: string) {
  return verifyPasswordResetCode(auth, code);
}

export function finishPasswordSetup(code: string, password: string) {
  return confirmPasswordReset(auth, code, password);
}

export function setupErrorKind(error: unknown): "invalid" | "weak" | "network" | "other" {
  const code = typeof error === "object" && error !== null && "code" in error ? error.code : "";
  if (code === "auth/expired-action-code" || code === "auth/invalid-action-code" || code === "auth/user-disabled" || code === "auth/user-not-found") return "invalid";
  if (code === "auth/weak-password" || code === "auth/password-does-not-meet-requirements") return "weak";
  if (code === "auth/network-request-failed" || code === "auth/too-many-requests") return "network";
  return "other";
}
