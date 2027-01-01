import type { FieldSize } from "./Field";
import { useContext } from "react";
import { LanguageContext } from "../../i18n/languageContext";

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

/** Header search field laid over the teal primary app bar. */
export const FIELD_HEADER_SEARCH_CLASSES =
  "w-full rounded-[4px] border border-transparent bg-black/[0.18] text-white outline-none transition-colors placeholder:text-white/[0.72] hover:bg-black/20 focus:border-white/60 focus:[box-shadow:0_0_0_1px_var(--color-action-primary-hover),0_0_0_3px_var(--color-background-surface)] disabled:cursor-not-allowed disabled:opacity-60";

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
  myanmar: "font-ds-myanmar text-ds-myanmar-body-small font-ds-regular",
};

export const FIELD_VALUE_TYPOGRAPHY: Record<FieldSize, { english: string; myanmar: string }> = {
  responsive: {
    english: "font-ds-english text-ds-english-body min-[1200px]:text-ds-english-body-small",
    myanmar: "font-ds-myanmar text-ds-myanmar-body min-[1200px]:text-ds-myanmar-body-small font-ds-regular",
  },
  sm: {
    english: "font-ds-english text-ds-english-body-small",
    myanmar: "font-ds-myanmar text-ds-myanmar-body-small font-ds-regular",
  },
  md: {
    english: "font-ds-english text-ds-english-body",
    myanmar: "font-ds-myanmar text-ds-myanmar-body font-ds-regular",
  },
  lg: {
    english: "font-ds-english text-ds-english-body",
    myanmar: "font-ds-myanmar text-ds-myanmar-body font-ds-regular",
  },
};

export function useFieldLanguage(lang?: string) {
  const context = useContext(LanguageContext);
  const resolvedLanguage = lang ?? context?.language ?? "en";
  return resolvedLanguage.trim().toLowerCase().startsWith("my");
}
