// User-facing error translation for FAQ writes. Bulk imports use one atomic
// batch, so any write failure means nothing in the batch was saved.

import { translate, type Language } from "../../i18n/translations.ts";

export function describeFaqWriteError(error: unknown, language: Language = "en"): string {
  const record =
    error && typeof error === "object"
      ? (error as { code?: unknown; message?: unknown })
      : {};
  const code = typeof record.code === "string" ? record.code : "";
  const message = typeof record.message === "string" ? record.message : "";

  if (code.includes("permission-denied")) {
    return translate(language, "faq.writeError.permission");
  }
  if (code.includes("unauthenticated")) {
    return translate(language, "faq.writeError.auth");
  }
  if (code.includes("unavailable") || code.includes("deadline-exceeded")) {
    return translate(language, "faq.writeError.unavailable");
  }
  if (code.includes("invalid-argument")) {
    return translate(language, "faq.writeError.invalid");
  }
  if (message) {
    const trimmed = message.replace(/[.\s]+$/, "");
    return translate(language, "faq.writeError.genericWithDetail", { detail: trimmed });
  }
  return translate(language, "faq.writeError.generic");
}
