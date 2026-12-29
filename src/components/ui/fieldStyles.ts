import type { FieldSize } from "./Field";
import { useSyncExternalStore } from "react";

export function getFieldAriaProps(
  existing: string | undefined,
  helpId: string | undefined,
  errorId: string | undefined,
) {
  const ids = [existing, helpId ?? errorId].filter(Boolean).join(" ") || undefined;
  return {
    "aria-describedby": ids,
    "aria-invalid": errorId ? true : undefined,
  };
}

export const FIELD_BASE_CLASSES =
  "w-full rounded-[4px] border border-[length:var(--border-width-1)] border-[var(--color-border-strong)] bg-[var(--color-background-surface)] text-[var(--color-text-primary)] outline-none transition-colors hover:border-[var(--color-text-secondary)] focus:border-[var(--color-focus-ring)] focus:[box-shadow:0_0_0_1px_var(--color-background-surface),0_0_0_3px_var(--color-focus-ring)] disabled:cursor-not-allowed disabled:border-[var(--color-border-default)] disabled:bg-[var(--color-background-disabled)] disabled:text-[var(--color-text-disabled)]";

export const FIELD_ERROR_CLASSES =
  "border-[var(--color-action-destructive-default)] hover:border-[var(--color-action-destructive-default)] focus:border-[var(--color-action-destructive-default)]";

export const FIELD_INPUT_SIZE_CLASSES: Record<FieldSize, string> = {
  responsive: "h-[40px] px-3 min-[1200px]:h-[32px]",
  sm: "h-[32px] px-3",
  md: "h-[40px] px-3",
  lg: "h-[48px] px-4",
};

export const FIELD_TEXTAREA_SIZE_CLASSES: Record<FieldSize, string> = {
  responsive: "min-h-[96px] px-3 py-3 min-[1200px]:min-h-[80px]",
  sm: "min-h-[80px] px-3 py-3",
  md: "min-h-[96px] px-3 py-3",
  lg: "min-h-[112px] px-4 py-3",
};

export const FIELD_LABEL_TYPOGRAPHY = {
  english: "font-ds-english text-ds-english-body-small font-normal",
  myanmar: "font-ds-myanmar text-ds-myanmar-body-small font-normal",
};

export const FIELD_VALUE_TYPOGRAPHY: Record<FieldSize, { english: string; myanmar: string }> = {
  responsive: {
    english: "font-ds-english text-ds-english-body min-[1200px]:text-ds-english-body-small",
    myanmar: "font-ds-myanmar text-ds-myanmar-body min-[1200px]:text-ds-myanmar-body-small",
  },
  sm: {
    english: "font-ds-english text-ds-english-body-small",
    myanmar: "font-ds-myanmar text-ds-myanmar-body-small",
  },
  md: {
    english: "font-ds-english text-ds-english-body",
    myanmar: "font-ds-myanmar text-ds-myanmar-body",
  },
  lg: {
    english: "font-ds-english text-ds-english-body",
    myanmar: "font-ds-myanmar text-ds-myanmar-body",
  },
};

function subscribeToDocumentLanguage(onChange: () => void) {
  if (typeof MutationObserver === "undefined" || typeof document === "undefined") {
    return () => {};
  }
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  return () => observer.disconnect();
}

function getDocumentLanguage() {
  return typeof document === "undefined" ? "en" : document.documentElement.lang || "en";
}

function getServerLanguage() {
  return "en";
}

export function useFieldLanguage(lang?: string) {
  const documentLanguage = useSyncExternalStore(
    subscribeToDocumentLanguage,
    getDocumentLanguage,
    getServerLanguage,
  );
  const resolvedLanguage = lang ?? documentLanguage;
  return resolvedLanguage.trim().toLowerCase().startsWith("my");
}
