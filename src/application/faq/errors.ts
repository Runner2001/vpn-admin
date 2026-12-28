// User-facing error translation for FAQ writes. Bulk imports use one atomic
// batch, so any write failure means nothing in the batch was saved.

export function describeFaqWriteError(error: unknown): string {
  const record =
    error && typeof error === "object"
      ? (error as { code?: unknown; message?: unknown })
      : {};
  const code = typeof record.code === "string" ? record.code : "";
  const message = typeof record.message === "string" ? record.message : "";

  if (code.includes("permission-denied")) {
    return "Permission denied: this account cannot write to messageFaqs. No FAQs were saved.";
  }
  if (code.includes("unauthenticated")) {
    return "Your session has expired. Sign in again. No FAQs were saved.";
  }
  if (code.includes("unavailable") || code.includes("deadline-exceeded")) {
    return "Firestore is temporarily unavailable. No FAQs were saved. Try again.";
  }
  if (code.includes("invalid-argument")) {
    return "One or more FAQs contain invalid data. No FAQs were saved.";
  }
  if (message) {
    const trimmed = message.replace(/[.\s]+$/, "");
    return `Could not save FAQs: ${trimmed}. No FAQs were saved.`;
  }
  return "Could not save FAQs. No FAQs were saved.";
}
